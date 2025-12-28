const { test, expect } = require('@playwright/test');

// Test Case 1: Successful login dengan standard user
test('TC001 - Successful login with standard user', async ({ page }) => {
  // Given I am on the Saucedemo login page
  await page.goto('https://www.saucedemo.com/');
  
  // When I enter username and password
  await page.fill('#user-name', 'standard_user');
  await page.fill('#password', 'secret_sauce');
  
  // And I click the login button
  await page.click('#login-button');
  
  // Then I should be redirected to the inventory page
  await expect(page).toHaveURL(/.*inventory.html/);
  
  // And I should see the products list
  await expect(page.locator('.inventory_list')).toBeVisible();
});

// Test Case 2: Login attempt dengan locked out user
test('TC002 - Login attempt with locked out user', async ({ page }) => {
  // Given I am on the login page
  await page.goto('https://www.saucedemo.com/');
  
  // When I enter locked_out_user credentials
  await page.fill('#user-name', 'locked_out_user');
  await page.fill('#password', 'secret_sauce');
  
  // And I click the login button
  await page.click('#login-button');
  
  // Then I should see an error message
  const errorMessage = page.locator('[data-test="error"]');
  await expect(errorMessage).toBeVisible();
  await expect(errorMessage).toContainText('Epic sadface: Sorry, this user has been locked out.');
  
  // And I should remain on the login page
  await expect(page).toHaveURL('https://www.saucedemo.com/');
});

// Test Case 3: Add products to cart dan checkout
test('TC003 - Add products to cart and complete checkout', async ({ page }) => {
  // Given I am logged in as standard_user
  await page.goto('https://www.saucedemo.com/');
  await page.fill('#user-name', 'standard_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');
  
  // When I add products to cart
  await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
  await page.click('[data-test="add-to-cart-sauce-labs-bike-light"]');
  
  // And I click on the shopping cart icon
  await page.click('.shopping_cart_link');
  
  // Then I should see 2 items in the cart
  const cartItems = page.locator('.cart_item');
  await expect(cartItems).toHaveCount(2);
  
  // When I proceed to checkout
  await page.click('[data-test="checkout"]');
  
  // And I enter checkout information
  await page.fill('[data-test="firstName"]', 'John');
  await page.fill('[data-test="lastName"]', 'Doe');
  await page.fill('[data-test="postalCode"]', '12345');
  await page.click('[data-test="continue"]');
  
  // And I finish the order
  await page.click('[data-test="finish"]');
  
  // Then I should see the order confirmation
  await expect(page.locator('.complete-header')).toContainText('Thank you for your order!');
});

// Test Case 4: Remove item from cart
test('TC004 - Remove item from cart', async ({ page }) => {
  // Given I am logged in
  await page.goto('https://www.saucedemo.com/');
  await page.fill('#user-name', 'standard_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');
  
  // When I add a product to cart
  await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
  
  // And I go to cart
  await page.click('.shopping_cart_link');
  
  // Then I should see 1 item
  const cartBefore = page.locator('.cart_item');
  await expect(cartBefore).toHaveCount(1);
  
  // When I remove the item
  await page.click('[data-test="remove-sauce-labs-backpack"]');
  
  // Then the cart should be empty
  const cartAfter = page.locator('.cart_item');
  await expect(cartAfter).toHaveCount(0);
});

// TC005 — Sort products by price low → high
test('TC005 - Sort products by price low to high', async ({ page }) => {

  await page.goto('https://www.saucedemo.com/');
  await page.fill('#user-name', 'standard_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');

  await expect(page).toHaveURL(/inventory/);

  // 🔹 Support both old & new UI selectors
  const sortSelect = page.locator(
    '[data-test="product_sort_container"], select.product_sort_container'
  );

  await sortSelect.first().waitFor({ state: 'visible' });
  await sortSelect.first().selectOption('lohi');

  // Read prices
  const priceTexts = await page.locator('.inventory_item_price').allTextContents();
  const prices = priceTexts.map(p => Number(p.replace('$', '')));

  const sorted = [...prices].sort((a, b) => a - b);
  expect(prices).toEqual(sorted);

  // Cheapest should be Onesie
  await expect(page.locator('.inventory_item_name').first())
    .toHaveText(/Onesie/i);
});

// Test Case 6: Login dengan problem user
test('TC006 - Login with problem user', async ({ page }) => {
  // Given I am on the login page
  await page.goto('https://www.saucedemo.com/');
  
  // When I enter problem_user credentials
  await page.fill('#user-name', 'problem_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');
  
  // Then I should be redirected to inventory page
  await expect(page).toHaveURL(/.*inventory.html/);
  
  // And I should see the products (may have image issues)
  await expect(page.locator('.inventory_list')).toBeVisible();
  
  // Verify that images are present (even if incorrect)
  const images = page.locator('.inventory_item_img img');
  await expect(images.first()).toBeVisible();
});

// Test Case 7: Logout functionality
test('TC007 - Logout functionality', async ({ page }) => {
  // Given I am logged in
  await page.goto('https://www.saucedemo.com/');
  await page.fill('#user-name', 'standard_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');
  
  // When I click the menu button
  await page.click('#react-burger-menu-btn');
  
  // And I click the logout link
  await page.click('#logout_sidebar_link');
  
  // Then I should be redirected to the login page
  await expect(page).toHaveURL('https://www.saucedemo.com/');
  
  // And I should not be able to access inventory without login
  await page.goto('https://www.saucedemo.com/inventory.html');
  await expect(page).toHaveURL('https://www.saucedemo.com/');
  await expect(page.locator('[data-test="error"]')).toContainText('Epic sadface: You can only access');
});