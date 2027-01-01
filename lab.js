(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const choices = $$("[data-concept]");
  const descriptions = $$(".pitch");
  choices.forEach((choice, index) => {
    choice.onclick = () => {
      $(".lab-body").dataset.demo = choice.dataset.concept;
      choices.forEach((button, i) => {
        button.setAttribute("aria-pressed", String(index === i));
        $("#" + button.dataset.concept).hidden = index !== i;
        descriptions[i].hidden = index !== i;
      });
    };
  });

  // These local examples simulate extraction. Nothing goes to a model, vendor or courier.
  const orders = [
    {
      mail: "Could you send 12 bags of coffee and six cartons of oat milk for Friday?",
      items: ["Coffee bags", "Oat milk cartons"],
      counts: [12, 6],
    },
    {
      mail: "Please restock our breakfast bar with 8 boxes of tea and 4 jars of honey.",
      items: ["Tea boxes", "Honey jars"],
      counts: [8, 4],
    },
    {
      mail: "We need ten crates of mangoes and another fifteen of oranges this week.",
      items: ["Mango crates", "Orange crates"],
      counts: [10, 15],
    },
  ];
  const message = $("#message");
  const lines = $("#order-lines");
  const approve = $("#approve");
  let state;
  function updateOrder() {
    const order = state[message.value];
    const sum = order.counts[0] + order.counts[1];
    $("#total").textContent = sum + " items";
    approve.disabled = order.approved;
    approve.textContent = order.approved ? "Approved" : "Approve order";
    $("#order-status").textContent = order.approved
      ? "Order approved in this demo only."
      : "Adjust quantities before approval.";
    [...lines.children].forEach((line, i) => {
      line.querySelector(".stepper span").textContent = order.counts[i];
      const [less, more] = line.querySelectorAll("button");
      less.disabled = order.approved || order.counts[i] === 1;
      more.disabled = order.approved || order.counts[i] === 99;
    });
  }
  function showOrder() {
    const order = state[message.value];
    $("#mail-content").textContent = "“" + order.mail + "”";
    $("#order-ref").textContent = "#ORD-10" + (message.selectedIndex + 1);
    lines.replaceChildren();
    order.items.forEach((name, i) => {
      const row = document.createElement("div");
      row.className = "item";
      row.innerHTML =
        '<span></span><div class="stepper"><button>−</button><span></span><button>+</button></div>';
      row.firstChild.textContent = name;
      row.querySelectorAll("button").forEach((button, j) => {
        button.setAttribute(
          "aria-label",
          (j ? "Increase " : "Decrease ") + name.toLowerCase(),
        );
        button.onclick = () => {
          order.counts[i] += j ? 1 : -1;
          updateOrder();
        };
      });
      lines.appendChild(row);
    });
    updateOrder();
  }
  function resetOrders() {
    state = orders.map((o) => ({
      ...o,
      counts: [...o.counts],
      approved: false,
    }));
    message.selectedIndex = 0;
    showOrder();
  }
  message.onchange = showOrder;
  approve.onclick = () => {
    state[message.value].approved = true;
    updateOrder();
  };
  $("#clear-orders").onclick = resetOrders;
  resetOrders();

  const routes = $$("input[name=route]");
  const dispatch = $("#dispatch");
  const routeStatus = $("#route-status");
  function renderRoute(sent = false) {
    const selected = routes.findIndex((r) => r.checked);
    $$(".journey").forEach((path, i) =>
      path.classList.toggle("chosen", i === selected),
    );
    routes.forEach((r) => {
      r.disabled = sent;
    });
    const arrival = selected === 0 ? "9:32 am" : "9:21 am";
    $("#eta").textContent = "ETA " + arrival;
    dispatch.disabled = sent;
    dispatch.textContent = sent ? "Dispatched" : "Dispatch";
    routeStatus.textContent = sent
      ? "Simulated delivery due at " + arrival + "."
      : "Leaving the depot at 9:00 am.";
  }
  routes.forEach((input) => {
    input.onchange = () => renderRoute();
  });
  dispatch.onclick = () => renderRoute(true);
  $("#clear-route").onclick = () => {
    routes[0].checked = true;
    renderRoute();
  };
  renderRoute();
})();
