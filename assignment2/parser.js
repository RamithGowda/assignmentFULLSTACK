/*
Raw IITK QR String:

02.240406,1,MEQCICA3tP//kRSuipHQXfj6WU6WA0EnH56gqleeBbKyu72TAiBcJU91zqCzj7T56rIfTkdNTubsfRbLMMRL7NT+ibfZkA==.iitkidcard

Roll Number Location:

02.<ROLL_NUMBER>,1,...

Example:

02.240406,1,...

Roll Number = 240406
*/

function extractRollNumber(qrString) {
    const match = qrString.match(/02\.(\d{6}),/);
    return match ? match[1] : null;
}

function isRegistered(rollNumber) {
    const num = Number(rollNumber);

    return num >= 240001 &&
           num <= 240400;
}

module.exports = {
    extractRollNumber,
    isRegistered
};