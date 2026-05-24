# FlowerDesk — Enterprise IT Support Portal

FlowerDesk is a modern, premium, full-stack enterprise helpdesk and support ticket management application. Built from the ground up utilizing the **MVC architectural pattern**, it integrates a secure Spring Boot REST API backend with a high-performance, interactive vanilla HTML5/CSS3/JavaScript frontend. 

---

## 🌟 Premium Features

*   **Role-Based Dynamic Sign-Up:** Users can choose to sign up either as a **Standard User** (to raise and review tickets) or an **IT Support Agent** (to claim and solve tickets) directly on the signup screen. Global Administrator signup is strictly disabled.
*   **Custom Light & Dark Theme Switcher:** Fully customizable global theme toggle available in the header, storing preference in `localStorage` for responsive aesthetic persistence.
*   **Randomized Cartoon Avatars:** Automatically assigns unique, colorful cartoon SVGs via Dicebear to newly registered user profiles to create a personalized dashboard experience.
*   **Visual Form Safeguards:** Fixed and boundary-protected input forms to ensure no text area or selection blocks exceed card frames or container borders.
*   **Interactive Support Feedbacks:** Five-star quality rating controls and feedback notes to close and archive resolved IT tickets.
*   **Complete Security Audit Trail:** Centralized administrative log center tracking user sign-ins, ticket life cycle transitions, role alterations, and calling IP addresses.

---

## 🛠️ Technology Stack

### Backend Architecture
*   **Core:** Java 17+, Spring Boot 3
*   **Security:** Spring Security (Token-Based JWT Authentication)
*   **Persistence:** Spring Data JPA, Hibernate ORM
*   **Database:** MySQL 8

### Frontend Architecture
*   **Markup:** HTML5 (Semantic Structure)
*   **Styling:** Vanilla CSS3 (Custom Glassmorphism, CSS Grid, Transitions)
*   **Behavior:** Vanilla ES6 Javascript (Modular, Session Storage Guards)
*   **Icons:** FontAwesome v6

---

## 📁 Directory Structure

```text
FlowerDesk3.0/
├── backend/                  # Spring Boot Maven Project
│   ├── src/main/java/        # MVC Source files
│   │   └── com/flowerdesk/
│   │       ├── config/       # Security configs & Data Initializers
│   │       ├── controller/   # REST API Entrypoints
│   │       ├── dto/          # Data Transfer Objects
│   │       ├── entity/       # JPA Database Mapped Entities
│   │       ├── repository/   # Repository Adapters
│   │       └── service/      # Transactional Business Services
│   └── src/main/resources/
│       └── application.properties # Server, MySQL & Security parameters
│
├── frontend/                 # Static Web Workspace
│   ├── css/                  # Responsive styling systems
│   │   ├── main.css          # Design variables, Layouts, Forms, Tables
│   │   ├── components.css    # Cards, Badges, Buttons, Tabs, Modals
│   │   └── animations.css    # Premium slide and fade-in keyframes
│   ├── js/                   # Vanilla JS Module engines
│   │   ├── api.js            # Base JWT fetch client
│   │   ├── auth.js           # Header, Theme switcher, Sidebar layout rendering
│   │   ├── router.js         # Security guards and role-based guards
│   │   └── controllers...    # Page-specific handlers (profile, tickets, etc)
│   ├── index.html            # Landing page
│   ├── login.html            # Login gateway
│   ├── register.html         # User and Agent role registration
│   ├── dashboard.html        # Standard User dashboard
│   ├── tickets.html          # My Tickets list
│   ├── create-ticket.html    # Raise Support Ticket form
│   ├── ticket-detail.html    # Comments and Rating portal
│   ├── agent.html            # IT Agent ticket queue portal
│   └── admin.html            # Admin directory and audit trail
└── README.md                 # This Documentation
```

---

## 🚀 Execution & Setup Instructions

Follow these exact steps to start the application:

### Step 1: Initialize Database Setup
Ensure that your local **MySQL Server** is running and configured. 
1. Log in to your MySQL terminal and create the target schema:
   ```sql
   CREATE DATABASE IF NOT EXISTS flowerdesk_db;
   ```
2. Check that the configuration inside `backend/src/main/resources/application.properties` matches your local MySQL environment credentials:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/flowerdesk_db
   spring.datasource.username=YOUR USERNAME
   spring.datasource.password=YOUR PASSWORD
   ```

### Step 2: Run the Spring Boot Backend Server
Open your terminal window and start the Maven Spring Boot application:
```bash
cd backend
mvn spring-boot:run
```
On the very first launch, Hibernate will drop any previously created tables, construct a **fresh** enterprise layout, and seed the default **Global Administrator** account automatically.

### Step 3: Run the Frontend Static Web Server
Open a separate terminal window and launch a lightweight Python server inside the frontend folder:
```bash
cd frontend
python3 -m http.server 3000
```

Now, navigate to **`http://localhost:3000`** in your favorite browser to access FlowerDesk!

---

## 🔑 Authentication & Portal Entry

### 1. Global Administrator Account
Since Admin signup is disabled publicly, log in using the pre-seeded admin account:
*   **Username:** `admin`
*   **Password:** `admin123`
*   *Landing Panel:* Automatically lands on the **Admin Panel** (`admin.html`) containing the global user directory, audit trails, and role management.

### 2. New Registrations
Go to `register.html` and sign up:
*   **Role: Standard User** $\rightarrow$ Automatically logs in and lands on the **User Dashboard** (`dashboard.html`) to raise, comment, and rate tickets.
*   **Role: IT Support Agent** $\rightarrow$ Automatically logs in and lands on the **Agent Portal** (`agent.html`) to accept and resolve incoming support queues.
