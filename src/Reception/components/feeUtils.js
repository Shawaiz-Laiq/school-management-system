import { FEE } from "../../teacher/data/demo";

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(`teacher2_${key}`)) || {};
  } catch {
    return {};
  }
};

// Student ki individual fee > class ki fee > default fee
export const getFeeAmount = (student, type) => {
  if (!student) return Number(FEE[type] || 0);

  const classFees = read("feeStructure");
  const studentFees = read("studentFeeSettings");

  const individual = studentFees[student.key]?.[type];
  const classAmount = classFees[student.cls]?.[type];

  if (individual !== undefined && individual !== "") {
    return Number(individual);
  }

  if (classAmount !== undefined && classAmount !== "") {
    return Number(classAmount);
  }

  return Number(FEE[type] || 0);
};