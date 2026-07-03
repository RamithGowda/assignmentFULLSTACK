require("dotenv").config();

const fs = require("fs");
const path = require("path");
const tempDir = path.join(__dirname, "temp");

if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir);
}
const { TelegramBot } = require("node-telegram-bot-api");

const { decodeQR } = require("./qr");

const {
    extractRollNumber,
    isRegistered
} = require("./parser");

const {
    markPresent,
    getStats
} = require("./attendance");

const bot = new TelegramBot(
    process.env.BOT_TOKEN,
    { polling: true }
);

bot.onText(/\/start/, (msg) => {
    bot.sendMessage(
        msg.chat.id,
        "Send IITK ID Card photo."
    );
});

bot.on("photo", async (msg) => {

    try {

        const photo =
            msg.photo[msg.photo.length - 1];

        const filePath = await bot.downloadFile(
    photo.file_id,
    tempDir
);

        const qrString =
            await decodeQR(filePath);

        const rollNumber =
            extractRollNumber(qrString);

        if (!rollNumber) {
            return bot.sendMessage(
                msg.chat.id,
                "No roll number found."
            );
        }

        if (!isRegistered(rollNumber)) {
            return bot.sendMessage(
                msg.chat.id,
                "Roll number out of range."
            );
        }

        const result =
            markPresent(rollNumber);

        if (!result.success) {
            return bot.sendMessage(
                msg.chat.id,
                `Already marked.\nTimestamp: ${result.timestamp}`
            );
        }

        bot.sendMessage(
            msg.chat.id,
            `Attendance marked for ${rollNumber}`
        );

    } catch (err) {

        bot.sendMessage(
            msg.chat.id,
            `Error: ${err.message}`
        );
    }
});

bot.onText(/\/report/, (msg) => {

    const stats = getStats();

    bot.sendMessage(
        msg.chat.id,
        `Total Present: ${stats.total}\n\n${stats.rollNumbers.join("\n")}`
    );
});

bot.onText(/\/export/, (msg) => {

    try {

        const attendanceData =
            JSON.parse(
                fs.readFileSync(
                    "attendance.json",
                    "utf8"
                )
            );

        let csv =
            "RollNumber,Timestamp\n";

        Object.entries(attendanceData)
            .forEach(([roll, time]) => {
                csv += `${roll},${time}\n`;
            });

        const filePath =
            path.join(
                __dirname,
                "attendance.csv"
            );

        fs.writeFileSync(
            filePath,
            csv
        );

        bot.sendDocument(
            msg.chat.id,
            filePath
        );

    } catch (err) {
        bot.sendMessage(
            msg.chat.id,
            err.message
        );
    }
});