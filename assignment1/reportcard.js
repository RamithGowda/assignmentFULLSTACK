const fs = require("fs");

class Student{
    constructor(name, scores){
        this.name = name;
        this.scores = scores;
    }

    get average(){
        let sum = 0;
        for (let score of this.scores){
            sum += score;
        }
        return sum / this.scores.length;
    }

    get letterGrade(){
        const avg = this.average;
        if (avg >= 90) return "A";
        if (avg >= 80) return "B";
        if (avg >= 70) return "C";
        if (avg >= 60) return "D";
        return "F";

    }

    summary(){
        let highest = this.scores[0];
        let lowest = this.scores[0];

        for (let score of this.scores){
            if (score > highest) highest = score;
            if (score < lowest) lowest = score;
        }
        return {highest , lowest};
    }
}

function getRemark(grade){
    switch(grade){
        case "A":
            return "Excellent!";
        case "B":
            return "Good";
        case "C":
            return "Average";
        case "D":
            return "Needs Improvement";
        case "F":
            return "Poor";
    }
}

function printReport(student) {

    const average = student.average;
    const grade = student.letterGrade;

    const { highest, lowest } = student.summary();

    const result =
        average >= 60 ? "PASS" : "FAIL";

    const [score1, score2, ...remaining] =
        student.scores;

    console.log(`
Student: ${student.name}

Scores: ${student.scores.join(", ")}

Score 1: ${score1}
Score 2: ${score2}`);
    for (let i = 0; i < remaining.length; i++ ){
        console.log(`Score ${i + 3}: ${remaining[i]}`);
    }
    
    console.log(`
Average: ${average.toFixed(1)}
Grade: ${grade}

Highest Score: ${highest}
Lowest Score: ${lowest}

Result: ${result}
Remark: ${getRemark(grade)}
`);
}

const args = process.argv.slice(2);

if (args.length > 0) {

    const name = args[0];

    const scores =
        args.slice(1).map(Number);

    if (scores.length < 3) {
        console.log(
            "Error: At least 3 scores are required."
        );

        process.exit(1);
    }

    const student =
        new Student(name, scores);

    printReport(student);
}
else {

    try {

        const data =
            fs.readFileSync(
                "students.json",
                "utf8"
            );

        const studentsData =
            JSON.parse(data);

        let highestStudent = null;
        let lowestStudent = null;

        let highestAverage = -Infinity;
        let lowestAverage = Infinity;

        console.log(
            "\nSTUDENT REPORT CARD\n"
        );

        for (const studentData of studentsData) {

            const student =
                new Student(
                    studentData.name,
                    studentData.scores
                );

            printReport(student);

            if (
                student.average >
                highestAverage
            ) {
                highestAverage =
                    student.average;

                highestStudent =
                    student.name;
            }

            if (
                student.average <
                lowestAverage
            ) {
                lowestAverage =
                    student.average;

                lowestStudent =
                    student.name;
            }
        }

        console.log(`CLASS SUMMARY

Highest Scorer: ${highestStudent}
Average Score : ${highestAverage.toFixed(1)}

Lowest Scorer : ${lowestStudent}
Average Score : ${lowestAverage.toFixed(1)}

`);

    } catch (error) {

        console.log(
            "Error reading students.json"
        );

    }
}