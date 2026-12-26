"use client";
import { ChangeEvent, useEffect, useState } from "react";
import axios from "axios";

type Question = { id: number; subject: string; text: string; options: string[] };
type Result = { score: number; total: number; correct: Record<number, number> };

const select = "rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900";
const button = "cursor-pointer rounded-lg bg-teal-700 px-5 py-2 font-medium text-white hover:bg-teal-800";

const syllabus: Record<string, string> = {
  Physics: "Physics and Measurement;Kinematics;Laws of Motion;Work, Energy and Power;Rotational Motion;Gravitation;Properties of Solids and Liquids;Thermodynamics;Kinetic Theory of Gases;Oscillations and Waves;Electrostatics;Current Electricity;Magnetic Effects of Current and Magnetism;Electromagnetic Induction and Alternating Currents;Electromagnetic Waves;Optics;Dual Nature of Matter and Radiation;Atoms and Nuclei;Electronic Devices;Experimental Skills",
  Chemistry: "Some Basic Concepts in Chemistry;Atomic Structure;Chemical Bonding and Molecular Structure;Chemical Thermodynamics;Solutions;Equilibrium;Redox Reactions and Electrochemistry;Chemical Kinetics;Classification of Elements and Periodicity;p-Block Elements;d- and f-Block Elements;Coordination Compounds;Purification and Characterisation of Organic Compounds;Basic Principles of Organic Chemistry;Hydrocarbons;Organic Compounds Containing Halogens;Organic Compounds Containing Oxygen;Organic Compounds Containing Nitrogen;Biomolecules;Principles Related to Practical Chemistry",
  Biology: "Diversity in Living World;Structural Organisation in Animals and Plants;Cell Structure and Function;Plant Physiology;Human Physiology;Reproduction;Genetics and Evolution;Biology and Human Welfare;Biotechnology and Its Applications;Ecology and Environment",
};

export default function MockTest() {
  const [filter, setFilter] = useState({ chapter: "", difficulty: "", count: "20" });
  const [questions, setQuestions] = useState<Question[]>([]);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [left, setLeft] = useState(0);
  const [message, setMessage] = useState("");

  const fail = (e: unknown) =>
    setMessage(axios.isAxiosError(e) ? e.response?.data?.message || e.message : "Something went wrong");
  const set = (e: ChangeEvent<HTMLSelectElement>) =>
    setFilter({ ...filter, [e.target.name]: e.target.value });
  const running = questions.length > 0 && !result;


  useEffect(() => {
    if (!running) return;
    if (left <= 0) { submit(); return; }
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left, running]);

  async function start() {
    try {
      const { data } = await axios.get<Question[]>("/api/test", { params: filter });
      setPicked({}); setResult(null); setLeft(data.length * 60); setQuestions(data);
      setMessage(data.length ? "" : "No questions match. Try another filter.");
    } catch (e) { fail(e); }
  }

  async function submit() {
    try {
      const { data } = await axios.post<Result>("/api/test", { ids: questions.map((q) => q.id), picked });
      setResult(data); setMessage("");
      window.scrollTo(0, 0);
    } catch (e) { fail(e); }
  }

  const style = (q: Question, n: number) => {
    if (result) {
      if (result.correct[q.id] === n) return "border-green-600 bg-green-100";
      return picked[q.id] === n ? "border-red-600 bg-red-100" : "border-gray-200";
    }
    return picked[q.id] === n ? "border-teal-700 bg-teal-50" : "border-gray-200 hover:bg-gray-50";
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 text-gray-900">
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-3xl font-bold">NEET mock test</h1>

        {!running && (
          <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:flex-wrap">
            <select name="chapter" value={filter.chapter} onChange={set} className={`${select} w-full sm:w-72`}>
  <option value="">All chapters</option>
  {Object.entries(syllabus).map(([subject, list]) => (
    <optgroup key={subject} label={subject}>
      {list.split(";").map((c) => (
        <option key={c} value={c}>{c}</option>
      ))}
    </optgroup>
  ))}
</select>
            <select name="difficulty" value={filter.difficulty} onChange={set} className={select}>
              <option value="">All levels</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <select name="count" value={filter.count} onChange={set} className={select}>
              {[10, 20, 45, 90, 180].map((n) => <option key={n} value={n}>Up to {n} questions</option>)}
            </select>
            <button onClick={start} className={button}>Start test</button>
          </div>
        )}

        {message && <p className="text-red-600">{message}</p>}
        {result && (
          <h2 className="rounded-xl bg-white p-4 text-2xl font-bold">
            Score: {result.score} / {result.total}
          </h2>
        )}
        {running && (
          <div className="sticky top-0 flex justify-between rounded-lg bg-teal-700 px-4 py-3 text-white">
            <span>Answered {Object.keys(picked).length} of {questions.length}</span>
            <span>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
          </div>
        )}

        {questions.map((q, i) => (
          <div key={q.id} className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">{q.subject}</p>
            <p className="my-2 font-semibold">{i + 1}. {q.text}</p>
            {q.options.map((o, n) => (
              <label key={n} className={`mt-2 flex cursor-pointer gap-3 rounded-lg border p-3 ${style(q, n)}`}>
                <input type="radio" name={`q${q.id}`} disabled={!!result} checked={picked[q.id] === n}
                  onChange={() => setPicked({ ...picked, [q.id]: n })} />
                {o}
              </label>
            ))}
          </div>
        ))}

        {running && <button onClick={submit} className={button}>Submit test</button>}
      </div>
    </main>
  );
}