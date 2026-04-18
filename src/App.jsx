import React, { useEffect, useState } from "react";

const questions = [
  { id: "q1", text: "How satisfied are you with our products?", type: 5 },
  { id: "q2", text: "How fair are the prices compared to similar retailers?", type: 5 },
  { id: "q3", text: "How satisfied are you with the value for money of your purchase?", type: 5 },
  { id: "q4", text: "On a scale of 1-10 how would you recommend us to your friends and family?", type: 10 },
  { id: "q5", text: "What could we do to improve our service?", type: "text" }
];

const genId = () => "S-" + Date.now() + "-" + Math.floor(Math.random()*10000);

export default function App(){
  const [screen,setScreen] = useState("welcome");
  const [step,setStep] = useState(0);
  const [answers,setAnswers] = useState({});
  const [sessionId,setSessionId] = useState("");

  useEffect(()=>{
    if(screen==="thanks"){
      const t=setTimeout(()=>{
        setScreen("welcome");
        setStep(0);
        setAnswers({});
      },5000);
      return ()=>clearTimeout(t);
    }
  },[screen]);

  const startSurvey=()=>{
    setSessionId(genId());
    setScreen("survey");
  };

  const saveAnswer=(value)=>{
    const updated={...answers,[questions[step].id]:value};
    setAnswers(updated);
    localStorage.setItem("draft_"+sessionId, JSON.stringify(updated));
  };

  const submitSurvey=()=>{
    const submissions = JSON.parse(localStorage.getItem("survey_submissions") || "[]");
    submissions.push({
      sessionId,
      status:"COMPLETED",
      submittedAt:new Date().toISOString(),
      answers
    });
    localStorage.setItem("survey_submissions", JSON.stringify(submissions));
    setScreen("thanks");
  };

  if(screen==="welcome"){
    return <div className="wrap"><div className="card"><h1>Welcome</h1><p>We value your feedback.</p><button onClick={startSurvey}>Start Survey</button></div></div>
  }

  if(screen==="thanks"){
    return <div className="wrap"><div className="card"><h1>Thank You!</h1><p>Your feedback has been submitted.</p><small>Returning to welcome screen...</small></div></div>
  }

  const q=questions[step];

  return (
    <div className="wrap">
      <div className="card">
        <div className="top">
          <strong>Customer Survey</strong>
          <span>{step+1}/{questions.length}</span>
        </div>
        <div className="bar"><div className="fill" style={{width:`${((step+1)/questions.length)*100}%`}}></div></div>
        <h2>{q.text}</h2>

        {q.type==="text" ? (
          <textarea value={answers[q.id]||""} onChange={(e)=>saveAnswer(e.target.value)} />
        ) : (
          <div className="ratings">
            {Array.from({length:q.type},(_,i)=>(
              <button key={i} onClick={()=>saveAnswer(i+1)}>{i+1}</button>
            ))}
          </div>
        )}

        <div className="nav">
          <button disabled={step===0} onClick={()=>setStep(Math.max(0,step-1))}>Previous</button>
          {step<questions.length-1 ? (
            <>
              <button onClick={()=>setStep(step+1)}>Next</button>
              <button onClick={()=>setStep(step+1)}>Skip</button>
            </>
          ) : (
            <button onClick={()=>window.confirm("Submit Survey?") && submitSurvey()}>Submit</button>
          )}
        </div>
      </div>
    </div>
  );
}
