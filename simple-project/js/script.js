// ==============================================
// script.js - ShopEasy JavaScript
// One file used by all three pages
// ==============================================


// -----------------------------------------------
// STEP 1: PRODUCT LIST
// All products are stored here as an array of objects
// -----------------------------------------------

var products = [
  { id: 1, name: "Samsung Phone",    price: 850000,  category: "Electronics", emoji: "📱" },
  { id: 2, name: "HP Laptop",        price: 2200000, category: "Electronics", emoji: "💻" },
  { id: 3, name: "Wireless Earbuds", price: 120000,  category: "Electronics", emoji: "🎧" },
  { id: 4, name: "Men's Sneakers",   price: 95000,   category: "Fashion",     emoji: "👟" },
  { id: 5, name: "Ladies Dress",     price: 75000,   category: "Fashion",     emoji: "👗" },
  { id: 6, name: "Leather Handbag",  price: 130000,  category: "Fashion",     emoji: "👜" },
  { id: 7, name: "JS for Beginners", price: 45000,   category: "Books",       emoji: "📘" },
  { id: 8, name: "Business Book",    price: 38000,   category: "Books",       emoji: "📗" },
  { id: 9, name: "Electric Kettle",  price: 65000,   category: "Home",        emoji: "🫖" },
  { id: 10, name: "Wall Clock",      price: 42000,   category: "Home",        emoji: "🕐" }
];

// This variable remembers which category is selected
var selectedCategory = "All";


// -----------------------------------------------
// STEP 2: LOCALSTORAGE HELPERS
// These functions save and load the cart
// -----------------------------------------------

// Read the cart from localStorage
function getCart() {
  try {
    var saved = localStorage.getItem("cart");
    // If nothing is saved, return an empty array
    if (saved === null) {
      return [];
    }
    // Convert the saved text back into an array
    return JSON.parse(saved);
  } catch (error) {
    // If something goes wrong reading the cart, return empty
    console.log("Error reading cart: " + error);
    return [];
  }
}

// Save the cart to localStorage
function saveCart(cart) {
  try {
    // Convert the array to text and save it
    localStorage.setItem("cart", JSON.stringify(cart));
  } catch (error) {
    console.log("Error saving cart: " + error);
  }
}

// Count how many items are in the cart (sum of all quantities)
function getCartCount() {
  var cart = getCart();
  var total = 0;
  for (var i = 0; i < cart.length; i++) {
    total = total + cart[i].quantity;
  }
  return total;
}

// Format a number as UGX currency e.g. 850000 => "UGX 850,000"
function formatPrice(amount) {
  return "UGX " + amount.toLocaleString();
}


// -----------------------------------------------
// STEP 3: UPDATE CART BADGE
// Updates the number shown next to "Cart" in the navbar
// -----------------------------------------------

function updateCartBadge() {
  // getElementById finds the span with id="cart-count"
  var badge = document.getElementById("cart-count");
  if (badge !== null) {
    badge.textContent = getCartCount();
  }
}


// -----------------------------------------------
// STEP 4: HOME PAGE - Show Product Cards
// -----------------------------------------------

function showProducts(list) {
  // querySelector finds the div with id="product-grid"
  var grid = document.getElementById("product-grid");
  var noResults = document.getElementById("no-results");

  // Stop here if we are not on the home page
  if (grid === null) return;

  // Clear the grid before adding new cards
  grid.innerHTML = "";

  // If no products match, show the "no results" message
  if (list.length === 0) {
    noResults.style.display = "block";
    return;
  }

  // Hide the "no results" message
  noResults.style.display = "none";

  // Loop through each product and create a card
  for (var i = 0; i < list.length; i++) {
    var product = list[i];

    // createElement makes a new empty div
    var card = document.createElement("div");
    card.className = "product-card";

    // innerHTML fills the card with HTML content
    card.innerHTML =
      "<div class='product-emoji'>" + product.emoji + "</div>" +
      "<span class='product-cat'>" + product.category + "</span>" +
      "<h3>" + product.name + "</h3>" +
      "<p class='product-price'>" + formatPrice(product.price) + "</p>" +
      "<button class='add-btn' data-id='" + product.id + "'>Add to Cart</button>";

    // appendChild adds the card into the grid div
    grid.appendChild(card);
  }

  // Add click listeners to all "Add to Cart" buttons
  // querySelectorAll finds ALL elements with class "add-btn"
  var buttons = document.querySelectorAll(".add-btn");
  for (var b = 0; b < buttons.length; b++) {
    // addEventListener listens for a click on each button
    buttons[b].addEventListener("click", function() {
      // data-id tells us which product was clicked
      var productId = parseInt(this.getAttribute("data-id"));
      addToCart(productId);

      // Change button text briefly to confirm
      this.textContent = "Added!";
      this.style.backgroundColor = "#22a06b";
      var btn = this;
      setTimeout(function() {
        btn.textContent = "Add to Cart";
        btn.style.backgroundColor = "#1a73e8";
      }, 1200);
    });
  }
}


// -----------------------------------------------
// STEP 5: ADD TO CART
// -----------------------------------------------

function addToCart(productId) {
  try {
    // Find the product in our products array
    var product = null;
    for (var i = 0; i < products.length; i++) {
      if (products[i].id === productId) {
        product = products[i];
      }
    }

    if (product === null) return;

    // Get the current cart
    var cart = getCart();

    // Check if this product is already in the cart
    var found = false;
    for (var j = 0; j < cart.length; j++) {
      if (cart[j].id === productId) {
        // It already exists, just increase the quantity
        cart[j].quantity = cart[j].quantity + 1;
        found = true;
      }
    }

    // If not found, add it as a new item
    if (found === false) {
      cart.push({
        id:       product.id,
        name:     product.name,
        price:    product.price,
        emoji:    product.emoji,
        quantity: 1
      });
    }

    // Save the updated cart
    saveCart(cart);

    // Update the cart number in the navbar
    updateCartBadge();

  } catch (error) {
    alert("Something went wrong adding to cart: " + error);
  }
}


// -----------------------------------------------
// STEP 6: SEARCH - Filter by name
// -----------------------------------------------

function searchProducts() {
  // getElementById finds the search input
  var searchBox = document.getElementById("search-input");
  if (searchBox === null) return;

  var query = searchBox.value.toLowerCase();

  // Filter products that match the search AND selected category
  var results = [];
  for (var i = 0; i < products.length; i++) {
    var nameMatch     = products[i].name.toLowerCase().indexOf(query) !== -1;
    var categoryMatch = (selectedCategory === "All") || (products[i].category === selectedCategory);

    if (nameMatch && categoryMatch) {
      results.push(products[i]);
    }
  }

  showProducts(results);
}


// -----------------------------------------------
// STEP 7: FILTER BY CATEGORY
// -----------------------------------------------

function filterByCategory(category) {
  selectedCategory = category;

  // Remove "active" class from all buttons, add it to the clicked one
  var buttons = document.querySelectorAll(".filter-btn");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].className = "filter-btn";
  }

  // Find the button for this category and make it active
  var allBtns = document.querySelectorAll(".filter-btn");
  for (var j = 0; j < allBtns.length; j++) {
    if (allBtns[j].textContent === category) {
      allBtns[j].className = "filter-btn active";
    }
  }

  // Re-run the search with the new category
  searchProducts();
}


// -----------------------------------------------
// STEP 8: CART PAGE - Show Cart Items
// -----------------------------------------------

function showCart() {
  var cartList    = document.getElementById("cart-list");
  var emptyMsg    = document.getElementById("empty-message");
  var cartSummary = document.getElementById("cart-summary");

  // Stop if we are not on the cart page
  if (cartList === null) return;

  var cart = getCart();

  // Clear the list first
  cartList.innerHTML = "";

  // If cart is empty
  if (cart.length === 0) {
    emptyMsg.style.display    = "block";
    cartSummary.style.display = "none";
    return;
  }

  // Cart has items - hide empty message, show summary
  emptyMsg.style.display    = "none";
  cartSummary.style.display = "block";

  // Create a row for each cart item
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];

    // createElement makes a new div for this item
    var row = document.createElement("div");
    row.className = "cart-item";

    // innerHTML fills the row with the item details
    row.innerHTML =
      "<div class='cart-item-left'>" +
        "<div class='cart-item-emoji'>" + item.emoji + "</div>" +
        "<div>" +
          "<p class='cart-item-name'>" + item.name + "</p>" +
          "<p class='cart-item-price'>" + formatPrice(item.price) + " each</p>" +
        "</div>" +
      "</div>" +
      "<div class='qty-controls'>" +
        "<button class='qty-btn' data-id='" + item.id + "' data-action='decrease'>-</button>" +
        "<span class='qty-number'>" + item.quantity + "</span>" +
        "<button class='qty-btn' data-id='" + item.id + "' data-action='increase'>+</button>" +
      "</div>" +
      "<button class='remove-btn' data-id='" + item.id + "'>Remove</button>";

    // appendChild adds the row into the cart list
    cartList.appendChild(row);
  }

  // Add listeners to - and + buttons
  var qtyBtns = document.querySelectorAll(".qty-btn");
  for (var q = 0; q < qtyBtns.length; q++) {
    qtyBtns[q].addEventListener("click", function() {
      var id     = parseInt(this.getAttribute("data-id"));
      var action = this.getAttribute("data-action");
      changeQuantity(id, action);
    });
  }

  // Add listeners to Remove buttons
  var removeBtns = document.querySelectorAll(".remove-btn");
  for (var r = 0; r < removeBtns.length; r++) {
    removeBtns[r].addEventListener("click", function() {
      var id = parseInt(this.getAttribute("data-id"));
      removeFromCart(id);
    });
  }

  // Update the totals at the bottom
  updateTotals(cart);
}


// -----------------------------------------------
// STEP 9: CHANGE QUANTITY
// -----------------------------------------------

function changeQuantity(productId, action) {
  try {
    var cart = getCart();

    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === productId) {
        if (action === "increase") {
          cart[i].quantity = cart[i].quantity + 1;
        } else if (action === "decrease") {
          cart[i].quantity = cart[i].quantity - 1;
        }

        // If quantity reaches 0, remove the item
        if (cart[i].quantity <= 0) {
          cart.splice(i, 1);
        }
        break;
      }
    }

    saveCart(cart);
    showCart();        // Redraw the cart
    updateCartBadge(); // Update navbar number

  } catch (error) {
    alert("Error changing quantity: " + error);
  }
}


// -----------------------------------------------
// STEP 10: REMOVE FROM CART
// -----------------------------------------------

function removeFromCart(productId) {
  try {
    var cart = getCart();
    var newCart = [];

    // Keep every item EXCEPT the one being removed
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id !== productId) {
        newCart.push(cart[i]);
      }
    }

    saveCart(newCart);
    showCart();
    updateCartBadge();

  } catch (error) {
    alert("Error removing item: " + error);
  }
}


// -----------------------------------------------
// STEP 11: UPDATE TOTALS ON CART PAGE
// -----------------------------------------------

function updateTotals(cart) {
  var totalItems = 0;
  var totalPrice = 0;

  for (var i = 0; i < cart.length; i++) {
    totalItems = totalItems + cart[i].quantity;
    totalPrice = totalPrice + (cart[i].price * cart[i].quantity);
  }

  // getElementById updates the text on the page
  document.getElementById("total-items").textContent = totalItems;
  document.getElementById("total-price").textContent = formatPrice(totalPrice);
}


// -----------------------------------------------
// STEP 12: CHECKOUT PAGE - Show Order Summary
// -----------------------------------------------

function showOrderSummary() {
  var orderList  = document.getElementById("order-list");
  var orderTotal = document.getElementById("order-total");

  // Stop if we are not on the checkout page
  if (orderList === null) return;

  var cart = getCart();
  orderList.innerHTML = "";

  if (cart.length === 0) {
    orderList.innerHTML = "<p style='color:gray;'>No items in cart.</p>";
    orderTotal.textContent = formatPrice(0);
    return;
  }

  var grandTotal = 0;

  for (var i = 0; i < cart.length; i++) {
    var lineTotal = cart[i].price * cart[i].quantity;
    grandTotal = grandTotal + lineTotal;

    // createElement makes a row for each item
    var row = document.createElement("div");
    row.className = "order-item-row";
    row.innerHTML =
      "<span>" + cart[i].emoji + " " + cart[i].name + " x" + cart[i].quantity + "</span>" +
      "<span>" + formatPrice(lineTotal) + "</span>";

    // appendChild adds each row to the order list
    orderList.appendChild(row);
  }

  orderTotal.textContent = formatPrice(grandTotal);
}


// -----------------------------------------------
// STEP 13: CHECKOUT FORM VALIDATION
// -----------------------------------------------

function setupCheckoutForm() {
  var placeOrderBtn = document.getElementById("place-order-btn");

  // Stop if we are not on the checkout page
  if (placeOrderBtn === null) return;

  // addEventListener listens for a click on the Place Order button
  placeOrderBtn.addEventListener("click", function() {
    try {
      // Read all form fields using getElementById
      var name    = document.getElementById("name").value.trim();
      var email   = document.getElementById("email").value.trim();
      var phone   = document.getElementById("phone").value.trim();
      var address = document.getElementById("address").value.trim();

      var errorMsg   = document.getElementById("error-msg");
      var successMsg = document.getElementById("success-msg");

      // Hide any previous messages
      errorMsg.style.display   = "none";
      successMsg.style.display = "none";

      // Check: cart must not be empty
      var cart = getCart();
      if (cart.length === 0) {
        throw new Error("Your cart is empty! Add items before checking out.");
      }

      // Check: all fields must be filled
      if (name === "" || email === "" || phone === "" || address === "") {
        throw new Error("Please fill in all fields.");
      }

      // Check: email must have @ and a dot
      if (email.indexOf("@") === -1 || email.indexOf(".") === -1) {
        throw new Error("Please enter a valid email address.");
      }

      // Check: phone must be exactly 10 digits
      if (phone.length !== 10 || isNaN(phone)) {
        throw new Error("Phone number must be exactly 10 digits.");
      }

      // --- If all checks pass, place the order ---

      // Calculate grand total
      var total = 0;
      for (var i = 0; i < cart.length; i++) {
        total = total + (cart[i].price * cart[i].quantity);
      }

      // Show success message
      successMsg.innerHTML =
        "Order placed successfully! Thank you, " + name + ".<br>" +
        "Total: " + formatPrice(total) + "<br>" +
        "We will deliver to: " + address;
      successMsg.style.display = "block";

      // Clear the cart after order
      localStorage.removeItem("cart");
      updateCartBadge();
      showOrderSummary();

      // Clear the form fields
      document.getElementById("name").value    = "";
      document.getElementById("email").value   = "";
      document.getElementById("phone").value   = "";
      document.getElementById("address").value = "";

    } catch (error) {
      // try...catch catches any error and shows it to the user
      var errorMsg = document.getElementById("error-msg");
      errorMsg.textContent   = error.message;
      errorMsg.style.display = "block";
    }
  });
}


// -----------------------------------------------
// STEP 14: SETUP FILTER AND SEARCH BUTTONS
// -----------------------------------------------

function setupHomePage() {
  // Stop if we are not on the home page
  if (document.getElementById("product-grid") === null) return;

  // Show all products when page first loads
  showProducts(products);

  // Search bar - listen as the user types
  var searchInput = document.getElementById("search-input");
  searchInput.addEventListener("input", function() {
    searchProducts();
  });

  // Filter buttons - each button calls filterByCategory with its name
  document.getElementById("btn-all").addEventListener("click",         function() { filterByCategory("All");         });
  document.getElementById("btn-electronics").addEventListener("click", function() { filterByCategory("Electronics"); });
  document.getElementById("btn-fashion").addEventListener("click",     function() { filterByCategory("Fashion");     });
  document.getElementById("btn-books").addEventListener("click",       function() { filterByCategory("Books");       });
  document.getElementById("btn-home").addEventListener("click",        function() { filterByCategory("Home");        });

  // Set "All" button as active by default
  document.getElementById("btn-all").className = "filter-btn active";
}


// -----------------------------------------------
// STEP 15: RUN EVERYTHING WHEN PAGE LOADS
// -----------------------------------------------

// Update cart badge on every page
updateCartBadge();

// Home page setup
setupHomePage();

// Cart page setup
showCart();

// Checkout page setup
showOrderSummary();
setupCheckoutForm();
