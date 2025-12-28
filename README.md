```gherkin
Feature: Saucedemo Login and Shopping Functionality

  Background:
    Given I am on the Saucedemo login page "https://www.saucedemo.com/"

  Scenario: Successful login with standard user
    Given I am on the login page
    When I enter username "standard_user"
    And I enter password "secret_sauce"
    And I click the login button
    Then I should be redirected to the inventory page
    And I should see the products list

  Scenario: Login attempt with locked out user
    Given I am on the login page
    When I enter username "locked_out_user"
    And I enter password "secret_sauce"
    And I click the login button
    Then I should see an error message "Epic sadface: Sorry, this user has been locked out."
    And I should remain on the login page

  Scenario: Add products to cart and checkout
    Given I am logged in as "standard_user" with password "secret_sauce"
    When I add "Sauce Labs Backpack" to cart
    And I add "Sauce Labs Bike Light" to cart
    And I click on the shopping cart icon
    Then I should see 2 items in the cart
    When I click the checkout button
    And I enter first name "John"
    And I enter last name "Doe"
    And I enter postal code "12345"
    And I click continue
    And I click finish
    Then I should see the order confirmation message "Thank you for your order!"

  Scenario: Remove item from cart
    Given I am logged in as "standard_user" with password "secret_sauce"
    When I add "Sauce Labs Backpack" to cart
    And I click on the shopping cart icon
    Then I should see 1 item in the cart
    When I click remove button for "Sauce Labs Backpack"
    Then the cart should be empty

  Scenario: Sort products by price low to high
    Given I am logged in as "standard_user" with password "secret_sauce"
    When I select sort option "Price (low to high)"
    Then the products should be sorted by price in ascending order
    And the first product should be "Sauce Labs Onesie"

  Scenario: Login with problem user and verify image issues
    Given I am on the login page
    When I enter username "problem_user"
    And I enter password "secret_sauce"
    And I click the login button
    Then I should be redirected to the inventory page
    And I should verify that product images may have issues

  Scenario: Logout functionality
    Given I am logged in as "standard_user" with password "secret_sauce"
    When I click the menu button
    And I click the logout link
    Then I should be redirected to the login page
    And I should not be able to access inventory page without login
```
