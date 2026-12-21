/*
 * Marigold Kitchen enhancements.
 * This is a fictional demo: booking and order enquiries are prepared on the
 * visitor's device only and are not sent to a real restaurant.
 */
(function () {
  "use strict";

  var order = new Map();

  function money(value) {
    return "$" + value.toFixed(2).replace(/\.00$/, "");
  }

  function parsePrice(text) {
    var match = String(text || "").match(/[\d]+(?:\.\d+)?/);
    return match ? Number(match[0]) : 0;
  }

  function orderCount() {
    var total = 0;
    order.forEach(function (item) { total += item.qty; });
    return total;
  }

  function orderTotal() {
    var total = 0;
    order.forEach(function (item) { total += item.price * item.qty; });
    return total;
  }

  function updateOrderButton() {
    var button = document.querySelector(".mk-order-fab");
    if (!button) return;
    var count = orderCount();
    button.hidden = count === 0;
    button.textContent = "Order list (" + count + ") · " + money(orderTotal());
  }

  function addToOrder(name, price) {
    var existing = order.get(name);
    if (existing) existing.qty += 1;
    else order.set(name, { name: name, price: price, qty: 1 });
    updateOrderButton();
  }

  function makeAddButton(name, price) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "mk-add-btn";
    button.textContent = "Add +";
    button.setAttribute("aria-label", "Add " + name + " to the order list");
    button.addEventListener("click", function () {
      addToOrder(name, price);
      button.textContent = "Added ✓";
      window.setTimeout(function () { button.textContent = "Add +"; }, 1100);
    });
    return button;
  }

  function decorateItems() {
    document.querySelectorAll(".menu-item:not([data-mk-ready])").forEach(function (item) {
      var title = item.querySelector("h3");
      var price = item.querySelector(".price");
      if (!title || !price) return;
      item.dataset.mkReady = "true";
      var actions = document.createElement("div");
      actions.className = "mk-item-actions";
      price.replaceWith(actions);
      actions.appendChild(price);
      actions.appendChild(makeAddButton(title.textContent.trim(), parsePrice(price.textContent)));
    });

    document.querySelectorAll(".card:not([data-mk-ready])").forEach(function (card) {
      var title = card.querySelector("h3");
      var price = card.querySelector(".price");
      var body = card.querySelector(".card-body");
      if (!title || !price || !body) return;
      card.dataset.mkReady = "true";
      body.appendChild(document.createElement("br"));
      body.appendChild(makeAddButton(title.textContent.trim(), parsePrice(price.textContent)));
    });
  }

  function closeSheet() {
    var backdrop = document.querySelector(".mk-backdrop");
    if (backdrop) backdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  function openSheet(html) {
    var backdrop = document.querySelector(".mk-backdrop");
    var sheet = backdrop.querySelector(".mk-sheet");
    sheet.innerHTML = html;
    backdrop.classList.add("open");
    document.body.style.overflow = "hidden";
    var close = sheet.querySelector(".mk-close");
    if (close) {
      close.addEventListener("click", closeSheet);
      close.focus();
    }
    return sheet;
  }

  function sheetHead(title, subtitle) {
    return '<div class="mk-sheet-head"><div><h2>' + title + '</h2><p class="mk-sub">' +
      subtitle + '</p></div><button class="mk-close" type="button" aria-label="Close">×</button></div>';
  }

  async function copyText(text, button) {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied ✓";
    } catch (error) {
      button.textContent = "Select and copy the text above";
    }
  }

  function openBooking() {
    var today = new Date();
    var minDate = today.toISOString().slice(0, 10);
    var sheet = openSheet(
      sheetHead(
        "Book a table",
        "Demo booking enquiry — this prepares a message on your device and does not send a real reservation."
      ) +
      '<form class="mk-form">' +
        '<div class="mk-field"><label for="mk-name">Name</label><input id="mk-name" name="name" autocomplete="name" required placeholder="Your name"></div>' +
        '<div class="mk-field"><label for="mk-phone">Phone</label><input id="mk-phone" name="phone" autocomplete="tel" inputmode="tel" required placeholder="Phone number"></div>' +
        '<div class="mk-field"><label for="mk-date">Date</label><input id="mk-date" name="date" type="date" min="' + minDate + '" required></div>' +
        '<div class="mk-field"><label for="mk-time">Time</label><select id="mk-time" name="time" required>' +
          '<option value="">Choose a time</option><option>12:00</option><option>13:00</option><option>17:00</option>' +
          '<option>18:00</option><option>19:00</option><option>20:00</option><option>21:00</option></select></div>' +
        '<div class="mk-field"><label for="mk-guests">Guests</label><select id="mk-guests" name="guests" required>' +
          '<option value="">How many people?</option><option>1</option><option>2</option><option>3</option><option>4</option>' +
          '<option>5</option><option>6</option><option>7+</option></select></div>' +
        '<div class="mk-field"><label for="mk-area">Seating</label><select id="mk-area" name="area">' +
          '<option>No preference</option><option>Inside</option><option>Window</option><option>Quiet corner</option></select></div>' +
        '<div class="mk-field full"><label for="mk-notes">Notes</label><textarea id="mk-notes" name="notes" placeholder="Birthday, allergies, high chair, or anything else"></textarea></div>' +
        '<div class="mk-actions" style="grid-column:1/-1"><button class="mk-primary" type="submit">Prepare booking enquiry</button></div>' +
      '</form><div class="mk-result" role="status"></div>'
    );

    sheet.querySelector("form").addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(event.currentTarget);
      var message = [
        "Hello Marigold Kitchen, I would like to book a table.",
        "Name: " + data.get("name"),
        "Phone: " + data.get("phone"),
        "Date: " + data.get("date"),
        "Time: " + data.get("time"),
        "Guests: " + data.get("guests"),
        "Seating: " + data.get("area"),
        data.get("notes") ? "Notes: " + data.get("notes") : ""
      ].filter(Boolean).join("\n");

      var result = sheet.querySelector(".mk-result");
      result.textContent = message + "\n\nDemo only: nothing has been sent.";
      result.classList.add("show");

      var actions = document.createElement("div");
      actions.className = "mk-actions";
      var copy = document.createElement("button");
      copy.type = "button";
      copy.className = "mk-secondary";
      copy.textContent = "Copy booking message";
      copy.addEventListener("click", function () { copyText(message, copy); });
      actions.appendChild(copy);
      result.after(actions);
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function openOrder() {
    var sheet = openSheet(
      sheetHead(
        "Your order list",
        "Demo order enquiry — check the items, then copy the message. Nothing is sent automatically."
      ) + '<div class="mk-order-content"></div>'
    );
    renderOrder(sheet);
  }

  function renderOrder(sheet) {
    var content = sheet.querySelector(".mk-order-content");
    if (order.size === 0) {
      content.innerHTML = '<p class="mk-empty">Your order list is empty. Open the menu and tap <strong>Add +</strong> beside a dish.</p>' +
        '<div class="mk-actions"><a class="mk-primary" href="#/menu" style="text-align:center;text-decoration:none">See the menu</a></div>';
      content.querySelector("a").addEventListener("click", closeSheet);
      return;
    }

    var lines = "";
    order.forEach(function (item) {
      lines += '<div class="mk-order-line"><div><strong>' + item.name + '</strong><span>' +
        money(item.price) + ' each · ' + money(item.price * item.qty) + '</span></div>' +
        '<div class="mk-qty"><button type="button" data-action="minus" data-name="' + item.name + '" aria-label="Remove one ' + item.name + '">−</button>' +
        '<strong>' + item.qty + '</strong>' +
        '<button type="button" data-action="plus" data-name="' + item.name + '" aria-label="Add one ' + item.name + '">+</button></div></div>';
    });

    content.innerHTML = '<div class="mk-order-lines">' + lines + '</div>' +
      '<div class="mk-total"><span>Total</span><span>' + money(orderTotal()) + '</span></div>' +
      '<div class="mk-actions"><button class="mk-primary" type="button" data-copy-order>Copy order message</button>' +
      '<button class="mk-secondary" type="button" data-clear-order>Clear list</button></div>' +
      '<div class="mk-result" role="status"></div>';

    content.querySelectorAll("[data-action]").forEach(function (button) {
      button.addEventListener("click", function () {
        var item = order.get(button.dataset.name);
        if (!item) return;
        item.qty += button.dataset.action === "plus" ? 1 : -1;
        if (item.qty <= 0) order.delete(item.name);
        updateOrderButton();
        renderOrder(sheet);
      });
    });

    content.querySelector("[data-clear-order]").addEventListener("click", function () {
      order.clear();
      updateOrderButton();
      renderOrder(sheet);
    });

    content.querySelector("[data-copy-order]").addEventListener("click", function (event) {
      var message = ["Hello Marigold Kitchen, I would like to order:"];
      order.forEach(function (item) {
        message.push(item.qty + " × " + item.name + " — " + money(item.price * item.qty));
      });
      message.push("Total: " + money(orderTotal()));
      var text = message.join("\n");
      var result = content.querySelector(".mk-result");
      result.textContent = text + "\n\nDemo only: nothing has been sent.";
      result.classList.add("show");
      copyText(text, event.currentTarget);
    });
  }

  function buildChrome() {
    if (document.querySelector(".mk-mobile-bar")) return;

    var bar = document.createElement("nav");
    bar.className = "mk-mobile-bar";
    bar.setAttribute("aria-label", "Quick actions");
    bar.innerHTML = '<a href="#/menu">Menu</a><button class="mk-book" type="button">Book a table</button><a href="#/visit">Visit</a>';
    bar.querySelector(".mk-book").addEventListener("click", openBooking);
    document.body.appendChild(bar);

    var orderButton = document.createElement("button");
    orderButton.type = "button";
    orderButton.className = "mk-order-fab";
    orderButton.hidden = true;
    orderButton.addEventListener("click", openOrder);
    document.body.appendChild(orderButton);

    var backdrop = document.createElement("div");
    backdrop.className = "mk-backdrop";
    backdrop.innerHTML = '<section class="mk-sheet" role="dialog" aria-modal="true"></section>';
    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) closeSheet();
    });
    document.body.appendChild(backdrop);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeSheet();
    });
  }

  function start() {
    buildChrome();
    decorateItems();
    var root = document.getElementById("root");
    if (root) {
      new MutationObserver(decorateItems).observe(root, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
