import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Option "mo:core/Option";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type CallStatus = {
    #active;
    #acknowledged;
    #missed;
    #expired;
  };

  public type Employee = {
    name : Text;
    email : Text;
    department : Text;
    isOnline : Bool;
  };

  public type Call = {
    caller : Principal;
    recipient : Principal;
    timestamp : Time.Time;
    status : CallStatus;
    callType : {
      #individual : Principal;
      #group : [Principal];
    };
  };

  public type EmployeeInput = {
    name : Text;
    email : Text;
    department : Text;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    department : Text;
  };

  let employees = Map.empty<Principal, Employee>();
  let calls = Map.empty<Nat, Call>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextCallId = 0;

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func addEmployee(employeePrincipal : Principal, employeeInput : EmployeeInput) : async Principal {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add employees");
    };

    let newEmployee : Employee = {
      name = employeeInput.name;
      email = employeeInput.email;
      department = employeeInput.department;
      isOnline = false;
    };

    employees.add(employeePrincipal, newEmployee);

    AccessControl.assignRole(accessControlState, caller, employeePrincipal, #user);

    employeePrincipal;
  };

  public shared ({ caller }) func updateEmployee(employeePrincipal : Principal, employeeInput : EmployeeInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update employees");
    };

    switch (employees.get(employeePrincipal)) {
      case (null) { Runtime.trap("Employee not found") };
      case (?existingEmployee) {
        employees.add(employeePrincipal, {
          name = employeeInput.name;
          email = employeeInput.email;
          department = employeeInput.department;
          isOnline = existingEmployee.isOnline;
        });
      };
    };
  };

  public query ({ caller }) func fetchEmployeesByDepartment(department : Text) : async [(Principal, Employee)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can fetch employees by department");
    };

    employees.toArray().filter(
      func((_, emp)) { emp.department == department }
    );
  };

  public query ({ caller }) func searchEmployees(searchTerm : Text) : async [(Principal, Employee)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can search employees");
    };

    employees.toArray().filter(
      func((_, emp)) { emp.name.contains(#text searchTerm) or emp.email.contains(#text searchTerm) }
    );
  };

  public query ({ caller }) func getAllEmployeeStates() : async [(Principal, Employee)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view employee status");
    };
    employees.toArray();
  };

  public query ({ caller }) func getOnlineEmployees() : async [(Principal, Employee)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view online employee status");
    };

    employees.toArray().filter(
      func((_, emp)) { emp.isOnline }
    );
  };

  public shared ({ caller }) func initiateIndividualCall(recipient : Principal) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can initiate calls");
    };

    let call : Call = {
      caller;
      recipient;
      timestamp = Time.now();
      status = #active;
      callType = #individual(recipient);
    };

    calls.add(nextCallId, call);
    nextCallId += 1;
    nextCallId - 1;
  };

  public shared ({ caller }) func initiateGroupCall(recipients : [Principal]) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can initiate group calls");
    };

    let call : Call = {
      caller;
      recipient = caller;
      timestamp = Time.now();
      status = #active;
      callType = #group(recipients);
    };

    calls.add(nextCallId, call);
    nextCallId += 1;
    nextCallId - 1;
  };

  public shared ({ caller }) func acknowledgeCall(callId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can acknowledge calls");
    };

    switch (calls.get(callId)) {
      case (null) { Runtime.trap("Call does not exist!") };
      case (?call) {
        let isRecipient = switch (call.callType) {
          case (#individual(recipient)) { recipient == caller };
          case (#group(recipients)) {
            recipients.find(func(recipient) { recipient == caller }) != null;
          };
        };

        if (not isRecipient) {
          Runtime.trap("Unauthorized: You can only acknowledge calls directed to you");
        };

        calls.add(callId, { call with status = #acknowledged });
      };
    };
  };

  public shared ({ caller }) func checkIncomingCalls() : async ?Call {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check incoming calls");
    };

    switch (employees.get(caller)) {
      case (null) { Runtime.trap("Employee not found!") };
      case (?employee) {
        if (not employee.isOnline) {
          employees.add(caller, { employee with isOnline = true });
        };
        findPendingCall(caller);
      };
    };
  };

  func findPendingCall(userId : Principal) : ?Call {
    let activeCall = calls.toArray().find(
      func((_, call)) {
        call.status == #active and (switch (call.callType) {
          case (#individual(recipient)) { recipient == userId };
          case (#group(recipients)) {
            recipients.find(func(recipient) { recipient == userId }) != null;
          };
        });
      }
    );

    func isMostRecentActiveCall(acc : ?Call, next : (Nat, Call)) : ?Call {
      switch (acc) {
        case (null) {
          if (next.1.status == #active) { ?next.1 } else { null };
        };
        case (?accCall) {
          if (next.1.status == #active and next.1.timestamp > accCall.timestamp) {
            ?next.1;
          } else {
            ?accCall;
          };
        };
      };
    };

    switch (activeCall) {
      case (?(_, call)) { ?call };
      case (null) {
        calls.toArray().foldLeft(null, isMostRecentActiveCall);
      };
    };
  };

  public query ({ caller }) func getAdminCallHistory() : async [Call] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view call history");
    };

    calls.toArray().map(func((_, call)) { call });
  };

  public query ({ caller }) func getEmployeeCallHistory() : async [Call] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their call history");
    };

    calls.toArray()
      .filter(func((_, call)) {
        switch (call.callType) {
          case (#individual(recipient)) { recipient == caller };
          case (#group(recipients)) {
            recipients.find(func(recipient) { recipient == caller }) != null;
          };
        };
      })
      .map(func((_, call)) { call });
  };

  public query ({ caller }) func sortCallsByTimestampAsc() : async [Call] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view sorted call history");
    };

    let callsArray = calls.toArray();
    callsArray
      .map(func((_, a)) { a })
      .sort(
        func(a, b) {
          Int.compare(a.timestamp, b.timestamp);
        }
      );
  };

  public query ({ caller }) func sortCallsByTimestampDesc() : async [Call] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view sorted call history");
    };

    let callsArray = calls.toArray();
    callsArray
      .map(func((_, a)) { a })
      .sort(
        func(a, b) {
          Int.compare(b.timestamp, a.timestamp);
        }
      );
  };

  public shared ({ caller }) func poll() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can poll");
    };
    ();
  };
};
