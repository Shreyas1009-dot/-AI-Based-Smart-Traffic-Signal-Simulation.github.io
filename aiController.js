const aiText = document.getElementById("aiText");
const modeSelect = document.getElementById("modeSelect");

if (modeSelect && aiText) {
  modeSelect.addEventListener("change", () => {

    if (modeSelect.value === "manual") {
      aiText.innerText = "Manual mode: User controls traffic signals.";
    }

    if (modeSelect.value === "fixed") {
      aiText.innerText = "Fixed mode: Signals change at constant intervals.";
    }

    if (modeSelect.value === "ai") {
      aiText.innerText =
        "AI mode: System prioritizes congested roads to reduce waiting time.";
      updateAIMessage("Cars inside intersection cleared safely.");
    }

  });
}

