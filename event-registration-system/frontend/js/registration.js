
async function loadMyRegistrations() {

    const container = document.getElementById("myEvents");

    try {

        const response = await fetch("/api/registrations/my/list");

        const registrations = await response.json();

        if (!response.ok) {
            throw new Error(registrations.message || "Please login first");
        }

        container.innerHTML = "";

        if (registrations.length === 0) {
            container.textContent = "You have no registrations.";
            return;
        }

        registrations.forEach(registration => {

            const event = registration.eventId;

            if (!event) return;

            const card = document.createElement("div");
            card.className = "event-card";

            const title = document.createElement("h3");
            title.textContent = event.title;

            const venue = document.createElement("p");
            venue.textContent = "Venue: " + event.venue;

            const cancelButton = document.createElement("button");
            cancelButton.textContent = "Cancel Registration";
            cancelButton.className = "danger";

            cancelButton.addEventListener("click", async () => {

                if (!confirm("Cancel this registration?")) return;

                const result = await fetch(
                    `/api/registrations/${event._id}`,
                    { method: "DELETE" }
                );

                const data = await result.json();

                if (!result.ok) {
                    alert(data.message);
                    return;
                }

                alert(data.message);
                loadMyRegistrations();
            });

            card.append(title, venue, cancelButton);

            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}

loadMyRegistrations();
