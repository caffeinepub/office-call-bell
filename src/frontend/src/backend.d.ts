import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface EmployeeInput {
    name: string;
    email: string;
    department: string;
}
export type Time = bigint;
export interface Call {
    status: CallStatus;
    recipient: Principal;
    callType: {
        __kind__: "group";
        group: Array<Principal>;
    } | {
        __kind__: "individual";
        individual: Principal;
    };
    timestamp: Time;
    caller: Principal;
}
export interface Employee {
    name: string;
    isOnline: boolean;
    email: string;
    department: string;
}
export interface UserProfile {
    name: string;
    email: string;
    department: string;
}
export enum CallStatus {
    active = "active",
    expired = "expired",
    missed = "missed",
    acknowledged = "acknowledged"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    acknowledgeCall(callId: bigint): Promise<void>;
    addEmployee(employeePrincipal: Principal, employeeInput: EmployeeInput): Promise<Principal>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkIncomingCalls(): Promise<Call | null>;
    fetchEmployeesByDepartment(department: string): Promise<Array<[Principal, Employee]>>;
    getAdminCallHistory(): Promise<Array<Call>>;
    getAllEmployeeStates(): Promise<Array<[Principal, Employee]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEmployeeCallHistory(): Promise<Array<Call>>;
    getOnlineEmployees(): Promise<Array<[Principal, Employee]>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initiateGroupCall(recipients: Array<Principal>): Promise<bigint>;
    initiateIndividualCall(recipient: Principal): Promise<bigint>;
    isCallerAdmin(): Promise<boolean>;
    poll(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchEmployees(searchTerm: string): Promise<Array<[Principal, Employee]>>;
    sortCallsByTimestampAsc(): Promise<Array<Call>>;
    sortCallsByTimestampDesc(): Promise<Array<Call>>;
    updateEmployee(employeePrincipal: Principal, employeeInput: EmployeeInput): Promise<void>;
}
