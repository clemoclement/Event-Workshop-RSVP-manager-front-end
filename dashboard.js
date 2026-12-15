const list = document.getElementById("rsvp-list");
const message = document.getElementById("message");

async function loadRsvps() {
  const userId = getUserId();
  if (!userId) {
    window.location.href = "login.html";
    return;
  }

  message.textContent = "Loading...";
  list.innerHTML = "";

  try {
    const res = await fetch(`${API}/api/my-rsvps?userId=${userId}`);
    const events = await res.json();

    message.textContent =
      events.length === 0 ? "You haven't RSVPed to any events yet." : "";

    events.forEach((event) => {
      const card = document.createElement("div");

      const title = document.createElement("h3");
      title.textContent = event.title;

      const date = document.createElement("p");
      date.textContent = event.date;

      const status = document.createElement("p");
      status.textContent = `Status: ${event.status}`;

      card.append(title, date, status, createRSVPButton(event.id, loadRsvps));
      list.appendChild(card);
    });
  } catch (error) {
    message.textContent = "Could not load your RSVPs.";
  }
}

loadRsvps();