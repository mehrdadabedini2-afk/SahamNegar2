const BOURSEYAR = {
    capital: 100000000,

    async loadMarket() {
        const status = document.getElementById("status");
        status.innerText = "در حال دریافت اطلاعات بازار...";

        try {
            const response = await fetch(
                "https://raw.githubusercontent.com/mehrdadabedini2-afk/SahamNegar2/main/data/market.json"
            );

            if (!response.ok) throw new Error("دریافت اطلاعات ناموفق بود");

            const data = await response.json();

            status.innerText =
                "تعداد نمادهای دریافت‌شده: " + data.count +
                "\nآخرین به‌روزرسانی: " + data.updated;

            return data.stocks;

        } catch (error) {
            status.innerText = "خطا در دریافت اطلاعات بازار";
            return [];
        }
    }
};

async function analyze() {
    const stocks = await BOURSEYAR.loadMarket();

    if (stocks.length === 0) return;

    document.getElementById("status").innerText +=
        "\nاطلاعات دریافت شد؛ مرحله تحلیل در حال آماده‌سازی است.";
}
