const fetch = require("node-fetch");
const { Buffer } = require("buffer");

const submissionData = {
  source_code: Buffer.from(`
#include <iostream>
using namespace std;

int add(int a, int b) {
    return a + b;
}

int main() {
    int x, y;
    cin >> x >> y;
    cout << add(x, y) << endl;
    return 0;
}
`, "utf-8").toString("base64"),
  language_id: 52,
  stdin: Buffer.from("3 5", "utf-8").toString("base64")
};


async function submitCode() {
  const response = await fetch(
    "http://72.60.211.209:2358/submissions?base64_encoded=true&wait=true",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submissionData)
    }
  );

  const result = await response.json();
  result.stdout = Buffer.from(result.stdout || "", "base64").toString("utf-8");
  console.log(result);
}

submitCode();
