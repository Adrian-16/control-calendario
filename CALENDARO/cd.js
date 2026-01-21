document.addEventListener("DOMContentLoaded", () => {

    const year = new Date().getFullYear();

    const yearView = document.getElementById("yearView");
    const monthView = document.getElementById("monthView");
    const monthTitle = document.getElementById("monthTitle");
    const backBtn = document.getElementById("backBtn");
    const daysContainer = document.getElementById("daysContainer");
    const monthTotalDiv = document.getElementById("monthTotal");
    const yearTotalSpan = document.getElementById("yearTotal");

    let data = JSON.parse(localStorage.getItem("calendarData")) || {};

    const months = [
        "Enero","Febrero","Marzo","Abril","Mayo","Junio",
        "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"
    ];

    function saveData() {
        localStorage.setItem("calendarData", JSON.stringify(data));
    }

    function renderYear() {
        yearView.innerHTML = "";
        let totalYear = 0;

        months.forEach((name, m) => {
            const monthData = data[m] || {};
            let monthSum = 0;

            Object.values(monthData).forEach(d => {
                monthSum += Number(d.amount) || 0;
            });

            totalYear += monthSum;

            const div = document.createElement("div");
            div.className = "month-card";
            div.innerHTML = `
                <h3>${name}</h3>
                <div class="month-sum">$${monthSum.toFixed(2)}</div>
            `;

            div.onclick = () => {
                yearView.classList.add("hidden");
                monthView.classList.remove("hidden");
                monthTitle.textContent = `${name} ${year}`;
                renderMonth(m);
            };

            yearView.appendChild(div);
        });

        yearTotalSpan.textContent = `$${totalYear.toFixed(2)}`;
    }

    function renderMonth(m) {
        daysContainer.innerHTML = "";
        data[m] = data[m] || {};

        let totalMonth = 0;
        let weekSum = 0;

        const daysInMonth = new Date(year, m + 1, 0).getDate();

        for (let d = 1; d <= daysInMonth; d++) {
            const date = new Date(year, m, d);
            const dow = date.getDay();

            if (dow === 0 || dow === 6) continue;

            const entry = data[m][d] || { amount: 0, comment: "" };
            const amount = Number(entry.amount) || 0;

            weekSum += amount;
            totalMonth += amount;

            const div = document.createElement("div");
            div.className = "day";
            if (entry.comment) div.classList.add("has-comment");

            div.innerHTML = `
                <div><strong>${d}</strong></div>
                <div>$${amount.toFixed(2)}</div>
                ${entry.comment ? `<small>📝 ${entry.comment}</small>` : ""}
            `;

            div.onclick = () => {
                const newAmount = prompt("Monto del día:", amount);
                if (newAmount === null || newAmount === "" || isNaN(newAmount)) return;

                const newComment = prompt("Comentario (opcional):", entry.comment) || "";

                data[m][d] = {
                    amount: Number(newAmount),
                    comment: newComment
                };

                saveData();
                renderMonth(m);
                renderYear();
            };

            daysContainer.appendChild(div);

            if (dow === 5 || d === daysInMonth) {
                const weekDiv = document.createElement("div");
                weekDiv.className = "day";
                weekDiv.style.gridColumn = "span 5";
                weekDiv.style.background = "rgba(0,0,0,0.45)";
                weekDiv.style.fontWeight = "bold";
                weekDiv.textContent = `Total semanal: $${weekSum.toFixed(2)}`;

                daysContainer.appendChild(weekDiv);
                weekSum = 0;
            }
        }

        monthTotalDiv.textContent = `Total del mes: $${totalMonth.toFixed(2)}`;
    }

    backBtn.onclick = () => {
        monthView.classList.add("hidden");
        yearView.classList.remove("hidden");
        renderYear();
    };

    renderYear();
});
