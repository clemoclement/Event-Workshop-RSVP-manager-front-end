const API = "http://localhost:5000";

// Temporary fake login. Later, use Member 1's real login.
// In the browser console, run once: localStorage.setItem("userId", "test-user")
function getUserId() {
  return localStorage.getItem("userId");
}

// Builds the Going / Interested / Cancel buttons for one event
function createRSVPButton(eventId, onChange) {
  const box = document.createElement("div");

  const goingBtn = document.createElement("button");
  goingBtn.textContent = "Going";
  const interestedBtn = document.createElement("button");
  interestedBtn.textContent = "Interested";
  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Cancel RSVP";
  cancelBtn.style.display = "none";
  const note = document.createElement("p");

  box.append(goingBtn, interestedBtn, cancelBtn, note);

  // Highlights the chosen status and shows Cancel only if an RSVP exists
  function showStatus(status) {
    goingBtn.style.fontWeight = status === "Going" ? "bold" : "normal";
    interestedBtn.style.fontWeight = status === "Interested" ? "bold" : "normal";
    cancelBtn.style.display = status ? "inline" : "none";
    note.textContent = status ? `Your RSVP: ${status}` : "";
  }

  // On load, ask the server if this user already RSVPed
  const userId = getUserId();
  if (userId) {
    fetch(`${API}/api/rsvp/${eventId}?userId=${userId}`)
      .then((res) => res.json())
      .then((data) => showStatus(data.status))
      .catch(() => {});
  }

  async function send(url, options, newStatus) {
    try {
      const res = await fetch(url, options);
      const data = await res.json();
      if (!res.ok) {
        alert(data.error);
        return;
      }
      showStatus(newStatus);
      if (onChange) onChange();
    } catch (error) {
      alert("Could not reach the server");
    }
  }

  function chooseStatus(status) {
    const userId = getUserId();
    if (!userId) {
      window.location.href = "login.html"; // ask Member 1 for the real page name
      return;
    }
    send(
      `${API}/api/rsvp`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, eventId, status }),
      },
      status
    );
  }

  goingBtn.addEventListener("click", () => chooseStatus("Going"));
  interestedBtn.addEventListener("click", () => chooseStatus("Interested"));
  cancelBtn.addEventListener("click", () => {
    const userId = getUserId();
    send(`${API}/api/rsvp/${eventId}?userId=${userId}`, { method: "DELETE" }, null);
  });

  return box;
}