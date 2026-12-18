
const form = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transaction-list");
const filterCategory = document.getElementById("filter-category");
const errorMessage = document.getElementById("error-message");

const balanceElement = document.getElementById("total-balance");
const incomeElement = document.getElementById("total-income");
const expensesElement = document.getElementById("total-expenses");
const emptyMessage = document.getElementById("empty-message");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

let expenseChart = null;

dateInput.value = new Date().toISOString().split("T")[0];


function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}


form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0 || !date) {
        errorMessage.textContent = "Please enter valid transaction details.";
        return;
    }

    errorMessage.textContent = "";

    const transaction = {

        id: Date.now(),

        description: description,

        amount: amount,

        type: type,

        category: category,

        date: date

    };

    transactions.push(transaction);

    saveTransactions();

    renderApp();

    form.reset();

    dateInput.value = new Date().toISOString().split("T")[0];

});


function calculateTotals() {

    const income = transactions

        .filter(transaction => transaction.type === "income")

        .reduce((total, transaction) => {
            return total + transaction.amount;
        }, 0);


    const expenses = transactions

        .filter(transaction => transaction.type === "expense")

        .reduce((total, transaction) => {
            return total + transaction.amount;
        }, 0);


    const balance = income - expenses;

    balanceElement.textContent = `Rs ${balance.toLocaleString("en-PK")}`;

    incomeElement.textContent = `Rs ${income.toLocaleString("en-PK")}`;

    expensesElement.textContent = `Rs ${expenses.toLocaleString("en-PK")}`;

}


function renderTransactions() {

    transactionList.innerHTML = "";

    const selectedCategory = filterCategory.value;

    const filteredTransactions = transactions.filter(transaction => {

        return selectedCategory === "all" ||
            transaction.category === selectedCategory;

    });

    emptyMessage.classList.toggle("hidden", filteredTransactions.length > 0);

    filteredTransactions.forEach(transaction => {

        const row = document.createElement("tr");

        row.className = "border-b text-sm";

        const descriptionCell = document.createElement("td");
        descriptionCell.className = "py-4";
        descriptionCell.textContent = transaction.description;

        const categoryCell = document.createElement("td");
        categoryCell.className = "py-4";
        categoryCell.textContent = transaction.category;

        const dateCell = document.createElement("td");
        dateCell.className = "py-4";
        dateCell.textContent = transaction.date;

        const amountCell = document.createElement("td");
        amountCell.className = "py-4 font-semibold";

        amountCell.classList.add(
            transaction.type === "income" ? "text-green-600" : "text-red-500"
        );

        const sign = transaction.type === "income" ? "+" : "-";

        amountCell.textContent =
            `${sign} Rs ${transaction.amount.toLocaleString("en-PK")}`;

        const actionCell = document.createElement("td");
        actionCell.className = "py-4";

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        actionCell.appendChild(deleteButton);

        row.append(
            descriptionCell,
            categoryCell,
            dateCell,
            amountCell,
            actionCell
        );

        transactionList.appendChild(row);

    });

}


function deleteTransaction(id) {

    transactions = transactions.filter(transaction => {
        return transaction.id !== id;
    });

    saveTransactions();

    renderApp();

}


function renderChart() {

    const expenses = transactions.filter(transaction => {
        return transaction.type === "expense";
    });

    const categories = {};

    expenses.forEach(transaction => {

        if (!categories[transaction.category]) {
            categories[transaction.category] = 0;
        }

        categories[transaction.category] += transaction.amount;

    });

    const labels = Object.keys(categories);

    const values = Object.values(categories);

    const ctx = document.getElementById("expense-chart");

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {

        type: "doughnut",

        data: {

            labels: labels,

            datasets: [{

                data: values,

                backgroundColor: [
                    "#3b82f6",
                    "#22c55e",
                    "#f97316",
                    "#a855f7",
                    "#ef4444",
                    "#eab308"
                ],

                borderWidth: 0

            }]

        },

        options: {

            responsive: true,

            plugins: {

                legend: {
                    position: "bottom"
                }

            }

        }

    });

}


filterCategory.addEventListener("change", function() {

    renderTransactions();

});


function renderApp() {

    calculateTotals();

    renderTransactions();

    renderChart();

}


renderApp();
