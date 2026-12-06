import BaseSection from "@/components/BaseSection";
import { ResumeCard } from "@/components/ResumeCard";

interface WorkExperience {
    company: string;
    companyUrl?: string;
    companyLogo: string;
    position: string;
    startDate: Date;
    endDate?: Date;
    description?: string;
}

interface WorkExperienceProps {
    workExperiences: WorkExperience[];
}

const byStartDate = (a: WorkExperience, b: WorkExperience) => b.startDate.getTime() - a.startDate.getTime();

const byEndDate = (a: WorkExperience, b: WorkExperience) =>
    (b.endDate?.getTime() ?? Number.POSITIVE_INFINITY) - (a.endDate?.getTime() ?? Number.POSITIVE_INFINITY) ||
    byStartDate(a, b);

export default function WorkExperience({ workExperiences }: WorkExperienceProps) {
    const runningJobs = workExperiences.filter((workExperience) => !workExperience.endDate).length;

    return (
        <BaseSection title="Work Experience">
            <ul className="flex flex-col gap-y-2.5">
                {workExperiences.sort(runningJobs > 1 ? byStartDate : byEndDate).map((workExperience) => (
                    <ResumeCard
                        key={workExperience.company}
                        logoUrl={workExperience.companyLogo}
                        altText={workExperience.company}
                        title={workExperience.company}
                        subtitle={workExperience.position}
                        badges={[]}
                        startDate={workExperience.startDate}
                        endDate={workExperience.endDate}
                        description={workExperience.description}
                        href={workExperience.companyUrl}
                    />
                ))}
            </ul>
        </BaseSection>
    );
}
