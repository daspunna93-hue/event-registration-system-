
const eventForm = document.getElementById("eventForm");
const message = document.getElementById("message");
const adminEvents = document.getElementById("adminEvents");
const logoutBtn = document.getElementById("logoutBtn");

// CREATE EVENT
eventForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const date = document.getElementById("date").value;
    const venue = document.getElementById("venue").value.trim();
    const seatLimit = Number(document.getElementById("seatLimit").value);

    try {
        const response = await fetch("/api/events", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                description,
                date,
                venue,
                seatLimit
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || data.errors?.[0]?.msg || "Event creation failed");
        }

        message.textContent = "Event created successfully!";
        message.style.color = "green";

        eventForm.reset();
        loadAdminEvents();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
});


// LOAD EVENTS
async function loadAdminEvents() {
    try {
        const response = await fetch("/api/events");
        const events = await response.json();

        if (!response.ok) {
            throw new Error("Failed to load events");
        }

        adminEvents.innerHTML = "";

        if (events.length === 0) {
            adminEvents.textContent = "No events available.";
            return;
        }

        events.forEach(event => {
            const card = document.createElement("div");
            card.className = "event-card";

            const title = document.createElement("h3");
            title.textContent = event.title;

            const description = document.createElement("p");
            description.textContent = event.description || "";

            const date = document.createElement("p");
            date.textContent = "Date: " + new Date(event.date).toLocaleString();

            const venue = document.createElement("p");
            venue.textContent = "Venue: " + event.venue;

            const seats = document.createElement("p");
            seats.textContent = "Available Seats: " + event.availableSeats;

            const limit = document.createElement("p");
            limit.textContent = "Seat Limit: " + event.seatLimit;

            // EDIT BUTTON
            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";

            editBtn.addEventListener("click", () => {
                editEvent(event);
            });

            // DELETE BUTTON
            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.style.backgroundColor = "red";

            deleteBtn.addEventListener("click", () => {
                deleteEvent(event._id);
            });

            card.append(
                title,
                description,
                date,
                venue,
                seats,
                limit,
                editBtn,
                deleteBtn
            );

            adminEvents.appendChild(card);
        });

    } catch (error) {
        adminEvents.textContent = error.message;
    }
}


// EDIT EVENT
async function editEvent(event) {

    const title = prompt("Enter Event Title:", event.title);
    if (title === null) return;

    const description = prompt("Enter Description:", event.description || "");
    if (description === null) return;

    const date = prompt(
        "Enter Event Date (YYYY-MM-DDTHH:MM):",
        new Date(event.date).toISOString().slice(0, 16)
    );
    if (date === null) return;

    const venue = prompt("Enter Venue:", event.venue);
    if (venue === null) return;

    const seatLimit = prompt("Enter Seat Limit:", event.seatLimit);
    if (seatLimit === null) return;

    if (
        !title.trim() ||
        !venue.trim() ||
        !date.trim() ||
        !Number.isInteger(Number(seatLimit)) ||
        Number(seatLimit) < 1
    ) {
        alert("Please enter valid event information.");
        return;
    }

    try {
        const response = await fetch(`/api/events/${event._id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title.trim(),
                description: description.trim(),
                date,
                venue: venue.trim(),
                seatLimit: Number(seatLimit)
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || data.errors?.[0]?.msg || "Event update failed"
            );
        }

        message.textContent = "Event updated successfully!";
        message.style.color = "green";

        loadAdminEvents();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}


// DELETE EVENT
async function deleteEvent(eventId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`/api/events/${eventId}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Event deletion failed");
        }

        message.textContent = "Event deleted successfully!";
        message.style.color = "green";

        loadAdminEvents();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}


// LOGOUT
logoutBtn.addEventListener("click", async () => {
    try {
        const response = await fetch("/api/auth/logout", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Logout failed");
        }

        window.location.href = "login.html";

    } catch (error) {
        message.textContent = error.message;
    }
});


// INITIAL LOAD
loadAdminEvents();
