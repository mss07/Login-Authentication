# JWT Authentication Architecture

## Overview

**JSON Web Token (JWT)** is a secure method for transmitting information between parties as a JSON object. This document explains how JWT authentication works in this project, with detailed Mermaid diagrams.

---

## 1. What is a JWT?

A JWT is a string made of **three parts** separated by dots (`.`):

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6Im1laGFyQGlvdGZ5LmNvIiwiaWF0IjoxNzA1NzUyMDAwfQ.Piuil6YgY6wNoZHQE6boGcZzKeTUzEyI35ks6W3NpKk
|_______Header________|____________Payload_______________|___________Signature___________|
```

```mermaid
flowchart TB
    subgraph JWT["JWT Token Structure"]
        H["🔷 HEADER<br/>(Algorithm & Type)<br/>{alg: HS256, typ: JWT}"]
        P["🔶 PAYLOAD<br/>(User Data)<br/>{email, iat, exp}"]
        S["🔒 SIGNATURE<br/>(Verification)<br/>HMAC(Header + Payload, Secret)"]
        H --> P --> S
    end
```

| Part | Purpose | Example |
|------|---------|---------|
| **Header** | Tells how the token is signed | `{ "alg": "HS256", "typ": "JWT" }` |
| **Payload** | Contains user data (claims) | `{ "email": "mehar@iotfy.co", "exp": 1705755600 }` |
| **Signature** | Proves the token hasn't been tampered with | Encrypted hash of Header + Payload + Secret |

---

## 2. Authentication Flow (Login)

When a user logs in, they receive a token that acts as their "digital passport".

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 User
    participant F as 🖥️ Frontend<br/>(React)
    participant B as ⚙️ Backend<br/>(Express)
    participant K as 🔑 Secret Key

    U->>F: Enter email & password
    F->>B: POST /users<br/>{email, password}
    
    B->>B: Validate credentials
    
    alt ✅ Credentials Valid
        B->>K: Get SECRET_KEY from .env
        B->>B: jwt.sign({email}, SECRET_KEY, {expiresIn: '1h'})
        B-->>F: 200 OK<br/>{token: "eyJ...", token_type: "Bearer"}
        F->>F: Store token in Cookie<br/>(max-age: 3600)
        F->>U: Redirect to /dashboard
    else ❌ Credentials Invalid
        B-->>F: 401 Unauthorized
        F->>U: Show "Login Failed" alert
    end
```

### Key Points:
- The **Secret Key** never leaves the server
- The token payload is **encoded, not encrypted** - anyone can decode and read it!
- The signature ensures we know if someone tampered with the payload

---

## 3. Authorization Flow (Accessing Protected Resources)

Once logged in, the user tries to access protected pages/data.

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 User
    participant F as 🖥️ Frontend
    participant G as 🛡️ ProtectedRoute<br/>(Client Guard)
    participant M as 🚧 Middleware<br/>(Server Guard)
    participant R as 📦 Protected API<br/>(/me)

    U->>F: Navigate to /dashboard
    
    rect rgb(255, 245, 238)
        Note over F,G: 🔸 Layer 1: Client-Side Check
        F->>G: Check if cookie exists
        alt Cookie Missing
            G-->>U: ⛔ Redirect to Login
        else Cookie Exists
            G->>F: ✅ Render Dashboard
        end
    end

    rect rgb(240, 255, 240)
        Note over F,R: 🔹 Layer 2: Server-Side Verification
        F->>M: GET /me with Bearer TOKEN
        M->>M: Extract token from header
        M->>M: jwt.verify(token, SECRET_KEY)
        
        alt Token Valid
            M->>R: Allow request<br/>(req.user = decoded data)
            R-->>F: 200 OK {user: {email: "..."}}
            F->>U: Display user data
        else Token Invalid/Expired
            M-->>F: 403 Forbidden
            F->>F: Clear cookie
            F->>U: ⛔ Force logout
        end
    end
```

### Why Two Layers?
| Layer | Location | Purpose |
|-------|----------|---------|
| **Layer 1** | Frontend | Quick UX check - prevents showing protected UI to guests |
| **Layer 2** | Backend | Real security - prevents fake tokens from accessing data |

---

## 4. Token Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Login: User enters credentials
    Login --> Generated: Server creates JWT
    Generated --> Stored: Token saved in Cookie
    Stored --> InUse: Token sent with API requests
    
    InUse --> Valid: Server verifies signature ✅
    InUse --> Expired: Token past expiry time ⏰
    InUse --> Invalid: Signature does not match ❌
    
    Valid --> InUse: Continue using token
    Expired --> Logout: Clear cookie & redirect
    Invalid --> Logout: Clear cookie & redirect
    
    Logout --> [*]
    
    note right of Generated: Contains: email, iat, exp
    note right of Stored: Cookie: max-age=3600
```

---

## 5. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["🖥️ FRONTEND (React + Vite)"]
        LP[LoginPage]
        PR[ProtectedRoute]
        DP[DashboardPage]
        API[api.ts - Axios]
    end

    subgraph Server["⚙️ BACKEND (Express + TypeScript)"]
        EP1[POST /users]
        MW[authenticateToken<br/>Middleware]
        EP2[GET /me]
        JWT[jsonwebtoken]
        ENV[.env<br/>SECRET_KEY]
    end

    subgraph Storage["💾 STORAGE"]
        CK[(Browser Cookie)]
    end

    LP -->|1. Send credentials| API
    API -->|2. POST /users| EP1
    EP1 -->|3. Generate token| JWT
    JWT -.->|uses| ENV
    EP1 -->|4. Return token| API
    API -->|5. Store token| CK

    DP -->|6. Read token| CK
    DP -->|7. GET /me + Bearer token| MW
    MW -->|8. Verify| JWT
    MW -->|9. Valid| EP2
    EP2 -->|10. User data| DP

    PR -->|Check| CK
```

---

## 6. What's Currently Implemented ✅

| Feature | Status | Location |
|---------|--------|----------|
| User Login | ✅ | `POST /users` |
| JWT Generation | ✅ | `jwt.sign()` in `index.ts` |
| Token Storage | ✅ | Cookie with `max-age` |
| Client Route Guard | ✅ | `ProtectedRoute.tsx` |
| Server Middleware | ✅ | `authenticateToken()` |
| Protected API | ✅ | `GET /me` |
| Logout | ✅ | Cookie deletion |

---

## 7. What Could Be Added 🚀

| Feature | Why It Matters |
|---------|----------------|
| **HttpOnly Cookies** | Prevents JavaScript from reading the token (XSS protection). Server sets the cookie, not frontend. |
| **Refresh Tokens** | Short-lived access tokens (15min) + long-lived refresh tokens (7 days). More secure. |
| **Database Users** | Replace hardcoded credentials with real user database (PostgreSQL/MongoDB). |
| **Password Hashing** | Use `bcrypt` to hash passwords before storing. |
| **HTTPS** | Encrypt all traffic in production. Cookies should have `Secure` flag. |
| **Rate Limiting** | Prevent brute-force attacks on login endpoint. |
| **Logout Invalidation** | Store a "blacklist" of logged-out tokens until they expire. |

---

## 8. Security Considerations

```mermaid
flowchart LR
    subgraph Threats["⚠️ Common Attacks"]
        XSS["XSS\n(Cross-Site Scripting)"]
        CSRF["CSRF\n(Cross-Site Request Forgery)"]
        BF["Brute Force\n(Password Guessing)"]
    end

    subgraph Defenses["🛡️ Our Defenses"]
        D1["SameSite=Strict Cookie"]
        D2["Short Token Expiry (1h)"]
        D3["Server-Side Verification"]
    end

    subgraph TODO["📋 Recommended Additions"]
        T1["HttpOnly Cookies"]
        T2["Rate Limiting"]
        T3["HTTPS + Secure Flag"]
    end

    XSS -.->|mitigated by| T1
    CSRF -.->|mitigated by| D1
    BF -.->|mitigated by| T2
```

---

## Summary

1. **Login**: User sends credentials → Server validates → Server signs JWT → Frontend stores in cookie
2. **Access**: Frontend sends JWT in header → Middleware verifies signature → Protected route responds
3. **Security**: Token expires after 1 hour, SameSite cookie prevents CSRF, server-side check prevents fake tokens

The architecture ensures that even if someone views the Dashboard UI, they **cannot access real data** without a valid token signed by our server's secret key.
