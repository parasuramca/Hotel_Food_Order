# Running Traditional Food Factory in Visual Studio Code

This guide provides simple, step-by-step instructions on how to open, run, and develop the **Traditional Food Factory** application using **Visual Studio Code**.

---

## 📋 Prerequisites

Before starting, ensure you have the following installed on your machine:
1. **Visual Studio Code**: Download from [code.visualstudio.com](https://code.visualstudio.com/).
2. **Java Development Kit (JDK 21)**: (You already have this installed!).
3. **MongoDB**: Running locally on port `27017` (database name: `hotel_food_order_db`).

---

## 🔌 Recommended VS Code Extensions

For the best development experience, open VS Code, click on the **Extensions** icon (or press `Ctrl+Shift+X`), and install:
1. **Extension Pack for Java** (by Microsoft)
2. **Spring Boot Extension Pack** (by VMware)

---

## 🚀 Steps to Open and Run the Project

### Step 1: Open the Project Folder
1. Launch **Visual Studio Code**.
2. Go to **File** ➔ **Open Folder...** (or press `Ctrl+K Ctrl+O`).
3. Browse to the folder:
   `C:\Users\HOME\.gemini\antigravity\scratch\hotel-food-order`
4. Click **Select Folder**.

### Step 2: Ensure MongoDB is Running
Make sure local MongoDB is active. Open a terminal and check or start MongoDB:
```bash
mongod
```

### Step 3: Run the Backend Server
There are three ways to run the Spring Boot server inside VS Code:

#### Method A: Using the Run and Debug Panel (Simplest)
1. Click the **Run and Debug** icon on the Activity Bar on the side of VS Code (or press `Ctrl+Shift+D`).
2. At the top of the Run and Debug panel, make sure **Launch HotelFoodOrderApplication** is selected in the configuration dropdown.
3. Click the green **Play** button (or press `F5`).

#### Method B: Using Code Lens in the Main Application File
1. In the VS Code Explorer, navigate to:
   `src/main/java/com/example/hotelfoodorder/HotelFoodOrderApplication.java`
2. Open the file.
3. You will see a small **Run | Debug** code lens hover above the `public static void main` method.
4. Click **Run** (or press `F5` to debug).

#### Method C: Using the VS Code Terminal
1. Open a new terminal in VS Code (go to **Terminal** ➔ **New Terminal** or press `` Ctrl+` ``).
2. Run the Maven startup script:
   ```powershell
   ./mvnw.cmd spring-boot:run
   ```

Tomcat will start up and listen on port **`8080`**.

---

## 💻 Accessing the Application

Once the server logs show `Started HotelFoodOrderApplication...`, you can access the frontend:

* **Customer Portal**: Open your browser to **[http://localhost:8080](http://localhost:8080)**.
* **Staff Dashboard**: Open **[http://localhost:8080/admin.html](http://localhost:8080/admin.html)**.

### 🛠️ Working from VS Code (Live Server Support)
Thanks to the dynamic cross-origin API config, you can also run the frontend using VS Code's **Live Server** extension (which serves on port `5500` or opening `index.html` directly). The Javascript will automatically route API requests back to the backend running at `http://localhost:8080`!
