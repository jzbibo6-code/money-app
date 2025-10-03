// دالة مساعدة لاسترجاع البيانات من localStorage مع قيمة افتراضية
function getFromStorage(key, defaultValue) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : defaultValue;
  } catch (e) {
    console.warn(`خطأ في قراءة ${key} من localStorage:`, e);
    return defaultValue;
  }
}

// دالة مساعدة لحفظ المعاملة
function saveTransaction(type, amount) {
  const tx = {
    type,
    amount,
    date: new Date().toISOString()
  };
  const txList = getFromStorage("transactions", []);
  txList.push(tx);
  localStorage.setItem("transactions", JSON.stringify(txList));
}

// دالة تسجيل الخروج
function logout() {
  localStorage.removeItem("username");
  window.location.href = "index.html";
}

// دالة إرسال الأموال
function sendMoney() {
  const amount = prompt("أدخل المبلغ المراد إرساله:");
  if (!amount || isNaN(amount)) return;

  const amt = parseFloat(amount);
  let balance = getFromStorage("balance", 2500);

  // التحقق من حدود التحويل
  const limits = getFromStorage("transferLimits", { daily: 5000, monthly: 20000 });
  const today = new Date().toISOString().split("T")[0];
  const nowMonth = new Date().getMonth();
  let dailyTotal = 0;
  let monthlyTotal = 0;

  const txList = getFromStorage("transactions", []);
  txList.forEach(tx => {
    const txDate = new Date(tx.date);
    const txDay = txDate.toISOString().split("T")[0];
    const txMonth = txDate.getMonth();

    if (tx.type === "send") {
      if (txDay === today) dailyTotal += tx.amount;
      if (txMonth === nowMonth) monthlyTotal += tx.amount;
    }
  });

  if (dailyTotal + amt > limits.daily) {
    alert("تجاوزت الحد اليومي للتحويلات");
    return;
  }
  if (monthlyTotal + amt > limits.monthly) {
    alert("تجاوزت الحد الشهري للتحويلات");
    return;
  }

  if (amt > balance) {
    alert("الرصيد غير كافٍ");
    return;
  }

  if (confirm("هل أنت متأكد من تنفيذ العملية؟")) {
    balance -= amt;
    localStorage.setItem("balance", balance);
    const balanceElement = document.getElementById("balance");
    if (balanceElement) {
      balanceElement.innerText = balance.toFixed(2);
    }
    saveTransaction("send", amt);
    alert("تم إرسال الأموال بنجاح");
  }
}

// دالة استلام الأموال
function receiveMoney() {
  const amount = prompt("أدخل المبلغ المستلم:");
  if (!amount || isNaN(amount)) return;

  const amt = parseFloat(amount);
  let balance = getFromStorage("balance", 2500);
  balance += amt;
  localStorage.setItem("balance", balance);
  const balanceElement = document.getElementById("balance");
  if (balanceElement) {
    balanceElement.innerText = balance.toFixed(2);
  }
  saveTransaction("receive", amt);
  alert("تم استلام الأموال");
}

// عند تحميل الصفحة
window.onload = function () {
  // عرض اسم المستخدم
  const username = localStorage.getItem("username") || "مستخدم";
  const userNameElement = document.getElementById("userName");
  if (userNameElement) {
    userNameElement.innerText = username;
  }

  // عرض الرصيد
  const balanceElement = document.getElementById("balance");
  const balance = getFromStorage("balance", 2500);
  if (balanceElement) {
    balanceElement.innerText = parseFloat(balance).toFixed(2);
  }

  // عرض العملات المفضلة
  const currencyList = document.getElementById("currencyList");
  const currencies = getFromStorage("preferredCurrencies", ["LOCAL", "USD"]);
  if (currencyList) {
    currencyList.innerHTML = "";
    currencies.forEach(c => {
      const li = document.createElement("li");
      li.innerText = c;
      currencyList.appendChild(li);
    });
  }
};// دالة التحويل بين العملات
function setupCurrencyExchange() {
  const fromSelect = document.getElementById("fromCurrency");
  const toSelect = document.getElementById("toCurrency");
  const currencies = getFromStorage("preferredCurrencies", ["LOCAL", "USD"]);

  currencies.forEach(c => {
    const option1 = document.createElement("option");
    option1.value = c;
    option1.text = c;
    fromSelect.appendChild(option1);

    const option2 = document.createElement("option");
    option2.value = c;
    option2.text = c;
    toSelect.appendChild(option2);
  });

  const form = document.getElementById("exchangeForm");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const from = fromSelect.value;
    const to = toSelect.value;
    const amount = parseFloat(document.getElementById("exchangeAmount").value);

    if (from === to) {
      alert("يرجى اختيار عملتين مختلفتين");
      return;
    }

    if (isNaN(amount) || amount <= 0) {
      alert("يرجى إدخال مبلغ صالح");
      return;
    }

    const rates = getFromStorage("exchangeRates", []);
    const rateEntry = rates.find(r => r.from === from && r.to === to);

    if (!rateEntry) {
      alert(`لا يوجد سعر صرف محدد من ${from} إلى ${to}`);
      return;
    }

    const converted = amount * rateEntry.rate;

    if (confirm(`هل تريد تحويل ${amount} ${from} إلى ${converted.toFixed(2)} ${to} بسعر ${rateEntry.rate}؟`)) {
      saveTransaction("exchange", converted);
      alert(`تم تحويل ${amount} ${from} إلى ${converted.toFixed(2)} ${to}`);
    }
  });
}
  function reverseCurrencies() {
  const from = document.getElementById("fromCurrency");
  const to = document.getElementById("toCurrency");
  const temp = from.value;
  from.value = to.value;
  to.value = temp;
}



// تفعيل التحويل عند تحميل الصفحة
window.onload = function () {
  // ... باقي الكود السابق لعرض المستخدم والرصيد والعملات ...
  setupCurrencyExchange();
};if (!localStorage.getItem("exchangeRates")) {
  const defaultRates = [
    { from: "USD", to: "SYP", rate: 14000 },
    { from: "EUR", to: "USD", rate: 1.1 }
  ];
  localStorage.setItem("exchangeRates", JSON.stringify(defaultRates));
}