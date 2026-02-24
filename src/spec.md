# Specification

## Summary
**Goal:** Build a web-based office call bell system with role-based authentication, where admins can call employees individually or in groups, and employees receive full-screen visual and audio alerts.

**Planned changes:**
- Implement Internet Identity authentication with Admin and Employee roles supporting email, Google, Apple, and Microsoft login
- Create Admin dashboard showing employee list with name, email, department, and online/offline status, including search and department filtering
- Add employee management features for Admin to add and edit employees
- Implement individual call feature with a "Call" button for each employee
- Add group call functionality to call multiple selected employees simultaneously
- Create full-screen red flashing alert interface for employees with continuous bell sound, "Admin is calling you" message, timestamp, and acknowledge button
- Implement 3-second polling system for incoming calls and online/offline status tracking
- Build call history pages for both Admin (all calls with acknowledgment status) and Employees (personal call history)
- Add call acknowledgment functionality that stops alerts and updates call status
- Design mobile-responsive UI with dark/light mode toggle using warm, professional colors
- Create backend data model to store employees, calls, and user roles in Motoko

**User-visible outcome:** Admins can log in, manage employees, and call them individually or in groups. Employees receive urgent full-screen red flashing alerts with loud bell sounds when called by Admin, can acknowledge calls, and view their call history. The application works seamlessly on mobile phones with professional corporate styling and theme options.
