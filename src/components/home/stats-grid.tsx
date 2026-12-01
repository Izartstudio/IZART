import { getSiteCopy } from "@/sanity/site-copy";

export async function StatsGrid() {
  const { home } = await getSiteCopy();
  const stats = [
    { label: home.projectsLabel, value: home.projectsValue },
    { label: home.clientsLabel, value: home.clientsValue },
    { label: home.partnershipsLabel, value: home.partnershipsValue },
    { label: home.experienceLabel, value: home.experienceValue },
  ];
  return <dl className="about-stats__grid">
    {stats.map((stat, index) => <div className="about-stats__stat" key={index}>
      <dt>{stat.label}</dt>
      <dd>{stat.value}</dd>
    </div>)}
  </dl>;
}
