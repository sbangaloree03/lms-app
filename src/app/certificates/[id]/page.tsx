// Public page: anyone with the link can verify a certificate
import { orNotFound } from "@/lib/page";
import { getCertificate } from "@/services/certificate.service";
import PrintButton from "@/components/PrintButton";

type Props = { params: Promise<{ id: string }> };

export default async function CertificatePage({ params }: Props) {
  const { id } = await params;
  const cert = await orNotFound(getCertificate(id));

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-3xl border-[10px] border-double border-brand bg-white px-6 py-12 text-center sm:px-12">
        <p className="text-xs tracking-[0.3em] text-slate-500">CERTIFICATE OF COMPLETION</p>
        <p className="mt-6 text-slate-600">This certifies that</p>
        <h1 className="mt-2 text-4xl font-bold text-brand">{cert.user.name}</h1>
        <p className="mt-4 text-slate-600">has successfully completed the course</p>
        <h2 className="mt-2 text-2xl font-semibold">{cert.course.title}</h2>
        <p className="mt-6 text-sm text-slate-600">Instructor: {cert.course.instructor.name}</p>
        <p className="text-sm text-slate-600">Issued on {cert.issuedAt.toLocaleDateString("en-IN", { dateStyle: "long" })}</p>
        <p className="mt-6 text-xs tracking-widest text-slate-400">Certificate ID: {cert.id}</p>
      </div>
      <div className="flex justify-center">
        <PrintButton />
      </div>
    </div>
  );
}
