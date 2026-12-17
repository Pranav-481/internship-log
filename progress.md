# Internship Progress - December 17, 2026

## What I Worked On Today

Today, I continued developing my **SmartCart E-Commerce Web Application** using React.js, Go (Golang), and PostgreSQL.

I mainly focused on improving order management functionality, testing backend APIs, fixing frontend issues, and ensuring proper synchronization between the frontend and backend.

I implemented and tested the Get Order By ID API using Postman and verified order retrieval with JWT authentication.

I also fixed product image loading in the Orders page, improved order status update functionality, and successfully tested all order statuses.

Additionally, I discussed and planned separate Profile Management functionality for Admin and Customer users.

## What I Learned

Today I learned:

- How to test REST APIs using Postman.
- How to retrieve individual orders using an Order ID.
- How JWT authentication works with protected order APIs.
- How to retrieve product images from PostgreSQL.
- How to handle product image loading in React.
- How to manage order statuses in an e-commerce application.
- How to validate order status updates in the Go backend.
- How to manage frontend state after API responses.
- How to debug white-screen issues in React applications.
- How to synchronize order status information between frontend and backend.
- How customers can track their orders.
- How to plan separate profile management functionality for different user roles.

## What I Implemented

Today, I successfully completed the following tasks:

- Implemented and tested the Get Order By ID API using Postman.
- Verified order details retrieval with JWT authentication.
- Fixed product image loading in the Orders page.
- Updated the Get Orders API to fetch product images from PostgreSQL.
- Fixed Cancelled order status validation in the backend.
- Fixed the white-screen issue during order status updates.
- Improved frontend order state handling after status updates.
- Successfully tested all order status updates:
  - Pending
  - Processing
  - Shipped
  - Delivered
  - Cancelled
- Verified that customers can see updated order statuses in their order tracking page.
- Discussed Admin and Customer Profile Management.
- Planned separate profile functionality for Admin and Customer users, including name and password updates.

## How I Implemented It

First, I worked on the Get Order By ID API and tested it using Postman to verify that individual order details could be retrieved successfully.

I also verified that the API required valid JWT authentication to access protected order information.

Next, I fixed product image loading in the Orders page by updating the Get Orders API to retrieve product image information from PostgreSQL.

I then worked on resolving order status validation issues in the Go backend, particularly for Cancelled orders.

During order status updates, I encountered a white-screen issue. I investigated the frontend order state handling and fixed the issue to ensure that the application continued working properly after status changes.

Finally, I tested all five order statuses and verified that customers could see the updated status information in their order tracking page.

I also discussed the upcoming Admin and Customer Profile Management functionality and planned separate profile update options for both roles.

### Order Management Workflow

```text
          Admin Dashboard
                 |
                 v
          Update Order Status
                 |
                 v
             Go Backend
                 |
                 v
          Status Validation
                 |
                 v
        PostgreSQL Database
                 |
                 v
          Updated Order Data
                 |
                 v
          React Frontend
                 |
                 v
         Customer Order Tracking
```

### Order Status Management

```text
Pending
   |
   v
Processing
   |
   v
Shipped
   |
   v
Delivered

Cancelled - Supported status
```

## Any Problems or Errors I Faced

- Product images were not loading correctly in the Orders page.
- The Get Orders API needed to retrieve product image information from PostgreSQL.
- Cancelled order status validation was not working correctly in the backend.
- A white-screen issue occurred during order status updates.
- Frontend order state was not being handled correctly after certain status updates.
- Needed to ensure that updated order statuses were reflected correctly in customer order tracking.

## How I Solved Them

I updated the Get Orders API to retrieve product image information from PostgreSQL and fixed the image loading issue in the Orders page.

I corrected the backend validation for the Cancelled order status to ensure that it was handled properly.

I investigated the white-screen issue and improved frontend order state handling after API responses.

I tested all five order statuses to verify that the backend and frontend were working correctly.

Finally, I checked the customer order tracking page to confirm that updated order statuses were displayed correctly.

## What I Plan to Work On Next

Next, I plan to start implementing the Admin and Customer Profile Management functionality.

My upcoming tasks include:

- Creating separate Admin Profile functionality.
- Creating separate Customer Profile functionality.
- Implementing profile name updates.
- Implementing password update functionality.
- Connecting profile update APIs with the Go backend.
- Updating profile information in PostgreSQL.
- Implementing proper authentication and authorization.
- Testing profile update functionality.
- Improving profile management UI.
- Continuing to test existing order management features.
- Improving overall application security and reliability.

My goal is to develop complete profile management functionality for Admin and Customer users while continuing to improve the existing order management system.

---

**Project:** SmartCart - E-Commerce Web Application

**Technology Stack:** React.js, TypeScript, Go (Golang), PostgreSQL, pgxpool, REST APIs, JWT Authentication, Postman.