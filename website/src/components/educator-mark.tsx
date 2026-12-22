import Image from "next/image";

function EducatorMark() {
  return (
    <span
      className="grid size-9 place-items-center rounded-xl border border-emerald-900/10 bg-gradient-to-br from-emerald-50 to-emerald-100 text-accent-strong shadow-inner"
      aria-hidden="true"
    >
      <Image src={"/favicon.ico"} width={50} height={50} alt="educator-logo" />
    </span>
  );
}

export default EducatorMark;
