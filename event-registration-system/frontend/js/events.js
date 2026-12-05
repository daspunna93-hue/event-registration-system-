
const eventList = document.getElementById("eventList");
const message = document.getElementById("message");

async function loadEvents() {

    try {
        const response = await fetch("/api/events");

        const events = await response.json();

        if (!response.ok) {
            throw new Error("Failed to load events");
        }

        eventList.innerHTML = "";

        if (events.length === 0) {
            eventList.textContent = "No events available.";
            return;
        }

        events.forEach(event => {

            const card = document.createElement("div");
            card.className = "event-card";

            const title = document.createElement("h3");
            title.textContent = event.title;

            const description = document.createElement("p");
            description.textContent = event.description;

            const date = document.createElement("p");
            date.textContent =
                "Date: " + new Date(event.date).toLocaleString();

            const venue = document.createElement("p");
            venue.textContent = "Venue: " + event.venue;

            const seats = document.createElement("p");
            seats.textContent =
                "Available Seats: " + event.availableSeats;

            const button = document.createElement("button");

            button.textContent =
                event.availableSeats > 0
                ? "Register Now"
                : "Fully Booked";

            button.disabled = event.availableSeats <= 0;

            button.addEventListener("click", async () => {

                try {
                    const result = await fetch(
                        `/api/registrations/${event._id}`,
                        { method: "POST" }
                    );

                    const data = await result.json();

                    if (!result.ok) {
                        throw new Error(data.message);
                    }

                    alert(data.message);
                    loadEvents();

                } catch (error) {
                    alert(error.message);
                }
            });

            card.append(
                title,
                description,
                date,
                venue,
                seats,
                button
            );

            eventList.appendChild(card);
        });

    } catch (error) {
        message.textContent = error.message;
    }
}

loadEvents();
// SHOW ADMIN LINK ONLY FOR ADMIN
async function checkUserRole() {
    const adminLink = document.getElementById("adminLink");

    if (!adminLink) return;

    try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) {
            adminLink.style.display = "none";
            return;
        }

        const user = await response.json();

        if (user.role === "admin") {
            adminLink.style.display = "inline";
        } else {
            adminLink.style.display = "none";
        }

    } catch (error) {
        adminLink.style.display = "none";
    }
}

checkUserRole();