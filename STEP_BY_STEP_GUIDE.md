# Step-by-Step Guide: Product Management System

## Step 0: Check that you have
- Spring Tools for Eclipse (you have it)
- JDK 17 or newer
- MySQL Server 8 and MySQL Workbench
- Git for Windows (https://git-scm.com)
- A GitHub account
- Internet (Maven downloads libraries; the web page loads Bootstrap online)

## Step 1: Extract the zip
Right-click the zip > **Extract All** to a simple location, e.g. `C:\projects`.
You get `C:\projects\product-management-system` and this guide.

## Step 2: Check MySQL
Open MySQL Workbench and connect. Note your root password.
You do not need to create the database; the application creates `productdb` and the `Products` table.

## Step 3: Import into Spring Tools
1. **File > Import...**
2. **Maven > Existing Maven Projects** > Next
3. Root Directory: Browse to `C:\projects\product-management-system`
4. Tick `/pom.xml` > **Finish**
5. Wait for the progress bar (bottom right) to finish. The first time takes a few minutes.
6. If red errors remain: right-click project > **Maven > Update Project** > tick
   **Force Update of Snapshots/Releases** > OK.

## Step 4: Set your MySQL password
Skip this if your password is `root`.
1. Right-click project > **Run As > Run Configurations...**
2. Double-click **Spring Boot App** (or select your project's entry under it) and choose the project.
3. Main type: `com.aiet.productms.ProductManagementApplication`
4. **Environment** tab > **Add** > Name `DB_PASSWORD`, Value = your password > **Apply**

This keeps your password out of GitHub. If your MySQL user is not root, also add `DB_USERNAME`.

## Step 5: Run
Right-click project > **Run As > Spring Boot App** (or **Run** in the dialog above).
Success = the console shows `Started ProductManagementApplication` (Tomcat on port 8080).

## Step 6: Add sample data (optional)
In MySQL Workbench: **File > Open SQL Script** > `database/sample-data.sql` > run it **once**.

## Step 7: Test the web page
Open http://localhost:8080 (press Ctrl+F5 if you see an old design).
Take a screenshot of each and save it in `screenshots` with this exact name:

| File name | What to capture |
|---|---|
| 01-console-started.png | Application started in Spring Tools |
| 02-home.png | Home page with cards |
| 03-add.png | Product added |
| 04-validation.png | Form validation |
| 05-edit.png | Editing a product |
| 06-delete.png | Delete confirmation |
| 07-report-price.png | Minimum price report |
| 08-report-category.png | Category report |
| 09-report-top-stock.png | Top stock report |
| 10-database.png | Products table in MySQL |
| 11-view-products.png | All products table |

Press F12 and keep the **Console** tab empty during your demo.
If you show a 400 or 404 on purpose, the browser lists that response there; use Postman for those.

In Workbench run `SELECT * FROM productdb.Products;` and screenshot it.
(On Windows the table may be displayed as `products`; that is normal.)

## Step 8: Test the API in Postman (for your viva)
| Method | URL | Expected |
|---|---|---|
| POST | http://localhost:8080/api/v1/products | 201 |
| GET | http://localhost:8080/api/v1/products | 200 |
| GET | http://localhost:8080/api/v1/products/1 | 200 |
| PUT | http://localhost:8080/api/v1/products/1 | 200 |
| DELETE | http://localhost:8080/api/v1/products/1 | 204 |
| GET | http://localhost:8080/api/v1/products/999 | 404 |
| GET | http://localhost:8080/api/v1/products/reports/price?minPrice=500 | 200 |
| GET | http://localhost:8080/api/v1/products/reports/category?category=Electronics | 200 |
| GET | http://localhost:8080/api/v1/products/reports/top-stock?limit=3 | 200 |

For POST and PUT choose **Body > raw > JSON**:

    {"productName":"Monitor","category":"Electronics","price":8999,"quantity":6}

Also run the unit tests: right-click project > **Run As > JUnit Test** (4 tests).

## Step 9: Push to GitHub
1. Copy your screenshots into the `screenshots` folder (names are listed in its README).
2. On github.com: **+ > New repository** > name `product-management-system`.
   Do **not** tick README, .gitignore or license. Click **Create repository**.
3. Open the project folder, right-click > **Open Git Bash here**.
4. One-time setup (use your own details):

        git config --global user.name "Your Name"
        git config --global user.email "your-github-email@example.com"

5. Run these one by one:

        git init
        git add .gitignore pom.xml src/main/resources/application.properties
        git commit -m "Set up Spring Boot project and configuration"

        git add database src/main/java/com/aiet/productms/ProductManagementApplication.java src/main/java/com/aiet/productms/entity src/main/java/com/aiet/productms/repository
        git commit -m "Add Product entity, repository and database scripts"

        git add src/main/java/com/aiet/productms/dto src/main/java/com/aiet/productms/service src/main/java/com/aiet/productms/exception
        git commit -m "Add DTO, service layer and error handling"

        git add src/main/java/com/aiet/productms/controller src/test
        git commit -m "Add REST controller and unit tests"

        git add src/main/resources/static
        git commit -m "Add Bootstrap and JavaScript frontend"

        git add README.md screenshots
        git commit -m "Add documentation and screenshots"

        git branch -M main
        git remote add origin https://github.com/YOUR-USERNAME/product-management-system.git
        git push -u origin main

6. A GitHub sign-in window opens on the first push. Sign in, then refresh your repository page.

**Later changes:** `git add .` then `git commit -m "What you changed"` then `git push`.

## Common errors
| Message | Fix |
|---|---|
| Access denied for user 'root' | Wrong password: repeat Step 4 |
| Communications link failure | Start the MySQL service (services.msc) |
| Port 8080 was already in use | Stop the other app, or add environment variable `SERVER_PORT` = `8081` |
| release version 17 not supported | Window > Preferences > Java > Installed JREs: select JDK 17+, then Maven > Update Project |
| Non-resolvable parent POM | Check internet, then Maven > Update Project with Force Update |
| Page has no styling / Delete does nothing | Internet is needed to load Bootstrap |
| remote origin already exists | `git remote set-url origin <your-repo-url>` |

## Viva: how a request flows
Browser (`fetch`) > `ProductController` > `ProductServiceImpl` (validation, low stock logic)
> `ProductRepository` > MySQL `Products` table. The reply travels back as JSON (`ProductDTO`).
