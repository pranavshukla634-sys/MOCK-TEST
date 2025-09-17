let candidate = "Test User";
let mode = "PC"; 
function detectMode() {
  if (window.innerWidth <= 768) {
    mode = "Mobile";
    document.body.classList.add("mobile");
  } else {
    mode = "PC";
    document.body.classList.remove("mobile");
  }
}

    let current = 0;
    let responses = Array(questions.length).fill(null);
    let reviewFlags = Array(questions.length).fill(false);
    let questionTimes = Array(questions.length).fill(0);
    let timerInterval, perQuestionStart, totalSeconds = 60*25;

    function startTest() {
  let pass = document.getElementById("loginPass").value;
  if (pass !== "123") {
    document.getElementById("loginError").innerText = "Invalid Password!";
    return;
  }

  candidate = document.getElementById("loginName").value || "Test User";
  document.getElementById("candidateName").innerText = "Candidate: " + candidate;

  // ✅ Auto detect mode
  detectMode();
  window.addEventListener("resize", detectMode);

  document.getElementById("loginBox").style.display = "none";
  document.getElementById("testArea").style.display = "flex";
  perQuestionStart = Date.now();
  timerInterval = setInterval(updateTimer, 1000);
  loadPalette();
  loadQuestion(0);
}


    function loadPalette(){
      let palette = document.getElementById('palette');
      palette.innerHTML = '';
      questions.forEach((_,i)=>{
        let btn = document.createElement('button');
        btn.innerText = i+1;
        btn.onclick = ()=>{saveCurrent(); loadQuestion(i);};
        if(responses[i]!==null) btn.classList.add('attempted');
        else if(reviewFlags[i]) btn.classList.add('review');
        palette.appendChild(btn);
      });
      updateAttemptedCount();
    }
    function loadQuestion(i){
      let now = Date.now();
      if(perQuestionStart) questionTimes[current] += Math.floor((now - perQuestionStart)/1000);
      perQuestionStart = now;
      current = i;
      let q = questions[i];
      let box = document.getElementById('questionBox');
      box.innerHTML = `<div><b>Q${i+1}. ${q.q}</b></div>`;
      q.options.forEach((opt,idx)=>{
        box.innerHTML += `<div><label><input type='radio' name='opt' value='${idx}' ${responses[i]===idx?"checked":""}> ${opt}</label></div>`;
      });
    }
    function saveCurrent(){
      let checked = document.querySelector('input[name=opt]:checked');
      if(checked) responses[current] = parseInt(checked.value);
    }
    function saveNext(){ saveCurrent(); if(current<questions.length-1) loadQuestion(current+1); loadPalette();}
    function prevQuestion(){ saveCurrent(); if(current>0) loadQuestion(current-1); loadPalette();}
    function clearResponse(){ responses[current]=null; loadQuestion(current); loadPalette();}
    function markForReview(){ reviewFlags[current]=true; loadPalette();}
    function updateAttemptedCount(){
      document.getElementById('attemptedCount').innerText = responses.filter(r=>r!==null).length;
    }

    function submitTest(){
      saveCurrent();
      let now = Date.now();
      questionTimes[current] += Math.floor((now - perQuestionStart)/1000);
      clearInterval(timerInterval);
      document.getElementById('testArea').style.display='none';
      document.getElementById('thanksBox').style.display='block';
    }

    function showDashboard(){
      document.getElementById('thanksBox').style.display='none';
      document.getElementById('dashboardBox').style.display='block';
      let score=0, correct=0, wrong=0, skipped=0;
      responses.forEach((r,i)=>{ 
        if(r===null) skipped++;
        else if(r===questions[i].answer){ correct++; score++; }
        else wrong++;
      });
      document.getElementById('scoreBox').innerHTML = `Maximum Marks: ${questions.length} <br> Your Score: ${score}`;
      document.getElementById('summaryBox').innerHTML = `
        <p><b>Candidate:</b> ${candidate}</p>
        <p>Total Attempt: ${responses.filter(r=>r!==null).length}</p>
        <p>Total Correct: ${correct}</p>
        <p>Total Wrong: ${wrong}</p>
        <p>Total Skipped: ${skipped}</p>
      `;
      let qt = document.getElementById('questionTable');
      qt.innerHTML='';
      questions.forEach((q,i)=>{
        let btn = document.createElement('button');
        btn.innerHTML = `Q${i+1}<br>${questionTimes[i]}s`;
        if(responses[i]===null) btn.classList.add('skipped');
        else if(responses[i]===q.answer) btn.classList.add('correct');
        else btn.classList.add('wrong');
        btn.onclick=()=>reviewQuestion(i);
        qt.appendChild(btn);
      });
    }

    function reviewQuestion(i){
      let q = questions[i];
      let userAns = responses[i];
      let correctAns = q.answer;
      let rb = document.getElementById('reviewBox');
      rb.innerHTML = `
        <h3>Review Q${i+1}</h3>
        <p><b>Question:</b> ${q.q}</p>
      `;
      q.options.forEach((opt,idx)=>{
        let cls="";
        if(idx===correctAns) cls="correct-option";
        if(userAns===idx && userAns!==correctAns) cls="wrong-option";
        rb.innerHTML += `<div class="review-option ${cls}">${opt}</div>`;
      });
      rb.innerHTML += `<p><b>Time Spent:</b> ${questionTimes[i]} seconds</p>`;
    }

    function updateTimer(){
      let min = Math.floor(totalSeconds/60);
      let sec = totalSeconds%60;
      document.getElementById('timer').innerText=`${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
      if(totalSeconds>0) totalSeconds--; else submitTest();
    }

  document.getElementById("hamburger").addEventListener("click", function () {
    document.getElementById("sidebar").classList.toggle("active");
  });