import "dotenv/config";
import { prisma } from "../lib/prisma";

// chapter | level (e/m/h) | question | correct | wrong | wrong | wrong
const data = {
Physics: `
Units and Measurements|e|Which is an SI base unit?|Kelvin|Newton|Joule|Volt
Kinematics|e|A body starts from rest with a = 2 m/s². Its speed after 5 s is|10 m/s|5 m/s|25 m/s|2.5 m/s
Laws of Motion|m|A 10 N net force acts on 2 kg. Acceleration is|5 m/s²|2 m/s²|12 m/s²|20 m/s²
Work, Energy and Power|m|If momentum doubles (mass fixed), kinetic energy becomes|4 times|2 times|8 times|half
Rotational Motion|h|Moment of inertia of a solid sphere about its diameter is|2MR²/5|2MR²/3|MR²/2|MR²
Gravitation|m|At height R above Earth's surface (radius R), g becomes|g/4|g/2|g/8|g
Properties of Solids and Liquids|e|Young's modulus is the ratio of|longitudinal stress to longitudinal strain|shear stress to shear strain|pressure to volume strain|force to extension
Thermodynamics|m|In an isothermal process of an ideal gas, the change in internal energy is|zero|equal to work done|equal to heat given|negative
Kinetic Theory|m|RMS speed of gas molecules is proportional to|√T|T|T²|1/√T
Oscillations and Waves|m|If a simple pendulum's length becomes 4 times, its period becomes|2 times|4 times|half|16 times
Electrostatics|m|Doubling the distance between two point charges makes the force|one fourth|half|double|four times
Current Electricity|e|Two 6 Ω resistors in parallel give|3 Ω|12 Ω|6 Ω|36 Ω
Magnetic Effects of Current|m|Magnetic force on a charge moving parallel to the field is|zero|qvB|qv/B|maximum
Electromagnetic Induction and AC|h|At resonance in a series LCR circuit, impedance equals|R|zero|XL + XC|infinity
Electromagnetic Waves|e|Which has the shortest wavelength?|Gamma rays|X-rays|Ultraviolet|Radio waves
Optics|m|Power of a convex lens of focal length 50 cm is|+2 D|+0.5 D|−2 D|+50 D
Dual Nature of Matter|m|Maximum kinetic energy of photoelectrons depends on the light's|frequency|intensity|exposure time|beam area
Atoms and Nuclei|h|Fraction of a radioactive sample left after 3 half-lives is|1/8|1/3|1/6|1/9
Semiconductor Electronics|e|Doping silicon with phosphorus gives|n-type|p-type|an insulator|a metal`,
Chemistry: `
Mole Concept|m|Moles in 36 g of water are|2|1|18|36
Atomic Structure|m|Maximum electrons in a shell with n = 3 is|18|8|9|32
Periodic Classification|e|The most electronegative element is|Fluorine|Oxygen|Chlorine|Nitrogen
Chemical Bonding|m|The shape of methane is|Tetrahedral|Square planar|Trigonal planar|Linear
Thermodynamics (Chemistry)|m|A process is spontaneous at constant T and P when|ΔG < 0|ΔG > 0|ΔH > 0|ΔS = 0
Equilibrium|e|The pH of pure water at 25 °C is|7|0|1|14
Redox Reactions|e|Oxidation number of Mn in KMnO₄ is|+7|+2|+4|+6
p-Block Elements|m|Which is an amphoteric oxide?|Al₂O₃|Na₂O|CO₂|MgO
d- and f-Block Elements|h|Spin-only magnetic moment of Fe³⁺ is about|5.92 BM|4.90 BM|3.87 BM|1.73 BM
Coordination Compounds|m|Coordination number of Co in [Co(NH₃)₆]³⁺ is|6|3|4|9
Organic Chemistry Basics|e|Hybridisation of carbon in ethyne is|sp|sp²|sp³|dsp²
Hydrocarbons|m|Addition of HBr to propene (no peroxide) mainly gives|2-bromopropane|1-bromopropane|1,2-dibromopropane|propane
Solutions|m|Which is a colligative property?|Osmotic pressure|Viscosity|Surface tension|Refractive index
Electrochemistry|m|In a galvanic cell, oxidation occurs at the|anode|cathode|salt bridge|voltmeter
Chemical Kinetics|h|Half-life of a first order reaction is|0.693/k|k/0.693|1/(k[A])|[A]/2k
Alcohols, Aldehydes and Acids|m|Which gives a positive iodoform test?|Ethanol|Methanol|Benzyl alcohol|3-Pentanone
Amines and Biomolecules|e|Monomer of starch is|glucose|fructose|amino acid|ribose`,
Biology: `
Diversity of Living Organisms|e|Bacteria belong to kingdom|Monera|Protista|Fungi|Plantae
Cell|e|The powerhouse of the cell is the|mitochondrion|ribosome|Golgi body|lysosome
Cell Cycle|m|Crossing over occurs during|pachytene|leptotene|zygotene|diakinesis
Plant Physiology|m|Oxygen released in photosynthesis comes from|water|carbon dioxide|glucose|chlorophyll
Plant Growth|e|Which hormone promotes fruit ripening?|Ethylene|Auxin|Cytokinin|Gibberellin
Human Physiology|e|Insulin is secreted by|beta cells of pancreas|alpha cells of pancreas|adrenal cortex|thyroid
Excretion|m|Functional unit of the kidney is the|nephron|neuron|alveolus|villus
Reproduction|m|Fertilisation in humans usually occurs in the|ampulla of the fallopian tube|uterus|cervix|ovary
Genetics|h|In AaBb × AaBb, the fraction of aabb offspring is|1/16|1/8|3/16|1/4
Molecular Biology|m|Which base is found in RNA but not in DNA?|Uracil|Thymine|Adenine|Guanine
Evolution|e|Wings of a bird and an insect are|analogous organs|homologous organs|vestigial organs|atavisms
Human Health and Disease|m|Malaria is caused by|Plasmodium|Salmonella|Entamoeba|Wuchereria
Biotechnology|m|Restriction enzymes are used to|cut DNA at specific sites|join DNA fragments|copy RNA|digest proteins
Ecology|h|Which ecological pyramid is always upright?|Energy|Number|Biomass in sea|Biomass in a tree ecosystem`,
};

const levels = { e: "easy", m: "medium", h: "hard" };
const rows = Object.entries(data).flatMap(([subject, block]) =>
  block.trim().split("\n").map((line) => {
    const [chapter, level, text, right, ...wrong] = line.split("|");
    const options = [right, ...wrong].sort(() => Math.random() - 0.5);
    return { subject, chapter, difficulty: levels[level], text, options, answer: options.indexOf(right) };
  })
);

const { count } = await prisma.question.createMany({ data: rows, skipDuplicates: true });
console.log(`Added ${count} of ${rows.length} questions`);
await prisma.$disconnect();
