# Internship Progress - December 15, 2026

## What I Worked On Today

Today, I continued developing my **SmartCart E-Commerce Web Application** using React.js, Go (Golang), and PostgreSQL.

I mainly focused on developing a separate Owner Dashboard with restricted access and implementing account management functionality for Admin and Customer users.

I also worked on connecting Owner APIs with the frontend, configuring backend environment variables, and establishing a successful PostgreSQL database connection.

Additionally, I integrated Owner Dashboard access into the profile dropdown and successfully tested Owner login functionality.

## What I Learned

Today I learned:

- How to create a separate dashboard for application owners.
- How to implement role-based access control.
- Difference between Owner, Admin, and Customer permissions.
- How to restrict dashboard access based on user roles.
- How to implement account creation and deletion.
- How to manage user roles dynamically.
- How frontend applications communicate with backend APIs.
- How to connect Owner APIs with React components.
- How to configure environment variables using `.env` files.
- How Go loads backend environment configurations.
- How to establish PostgreSQL database connectivity.
- How to manage different user roles in a full-stack application.

## What I Implemented

Today, I successfully implemented the following functionalities:

- Created a separate Owner Dashboard.
- Implemented Owner-only dashboard access.
- Added Admin and Customer account management.
- Implemented account creation functionality.
- Implemented user role-changing functionality.
- Implemented account deletion functionality.
- Connected Owner APIs to the React frontend.
- Configured backend `.env` loading.
- Successfully connected the Go backend with PostgreSQL.
- Added Owner Dashboard access to the profile dropdown.
- Successfully tested and confirmed Owner login.

## How I Implemented It

First, I created a separate Owner Dashboard to manage Admin and Customer accounts independently.

I implemented role-based access control to ensure that only authorized Owner accounts can access the Owner Dashboard.

Next, I developed account management functionality that allows the Owner to create accounts, change user roles, and delete accounts.

I connected the Owner APIs with the React frontend to enable communication between the dashboard and the Go backend.

I also configured the backend `.env` file loading to manage database connection settings and other environment configurations.

After configuring the backend, I successfully established the PostgreSQL connection and tested the Owner login functionality.

Finally, I added Owner Dashboard navigation to the profile dropdown to make dashboard access easier for authorized Owner users.

### Application Architecture

```text
              SmartCart
                  |
                  v
            Authentication
                  |
                  v
             User Roles
                  |
       +----------+----------+
       |          |          |
       v          v          v
     Owner      Admin     Customer
       |          |          |
       v          v          v
 Owner         Admin     Customer
Dashboard    Dashboard   Dashboard
       |
       v
 Account Management
       |
       v
    Go Backend
       |
       v
   REST APIs
       |
       v
 PostgreSQL Database
```

## Any Problems or Errors I Faced

- Configuring backend environment variables correctly.
- Establishing a proper PostgreSQL database connection.
- Managing separate access permissions for Owner, Admin, and Customer roles.
- Connecting the newly created Owner APIs with the frontend.
- Ensuring that Owner Dashboard access was restricted to authorized users.
- Integrating Owner Dashboard navigation into the existing profile dropdown.

## How I Solved Them

I configured the backend `.env` loading to ensure that the required environment variables were available to the Go application.

I verified the PostgreSQL connection and confirmed that the backend could communicate with the database successfully.

I implemented role-based access restrictions to separate Owner, Admin, and Customer permissions.

I connected the Owner APIs with the frontend and integrated the dashboard navigation into the profile dropdown.

Finally, I tested the Owner login functionality and confirmed that the Owner Dashboard was accessible successfully.

## What I Plan to Work On Next

Next, I plan to continue improving the Owner Dashboard and strengthen the overall role-based authentication system.

My upcoming tasks include:

- Testing Owner account management functionality.
- Improving Admin and Customer account management.
- Verifying role-changing functionality.
- Testing account creation and deletion.
- Strengthening Owner-only route protection.
- Improving authentication and authorization.
- Testing API responses and error handling.
- Improving the Owner Dashboard UI.
- Verifying database updates after account operations.
- Testing the complete Owner, Admin, and Customer workflows.

My goal is to develop a secure and fully functional Owner Dashboard that provides complete control over Admin and Customer account management in the SmartCart application.

---

**Project:** SmartCart - E-Commerce Web Application

**Technology Stack:** React.js, TypeScript, Go (Golang), PostgreSQL, REST APIs, JWT Authentication.