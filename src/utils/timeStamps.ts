
export function IndianDateTime() {
    const date = new Date();
    const offset = 5.5 * 60; // IST offset in minutes
    const istTime = new Date(date.getTime() + offset * 60 * 1000);
    return istTime;
};


