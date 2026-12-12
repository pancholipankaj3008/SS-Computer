import PageHeader from '../components/PageHeader.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import ContactCta from '../components/ContactCta.jsx';
import { SERVICES } from '../data/content.js';
import { useTitle } from '../hooks.js';

export default function Services() {
  useTitle('Services');
  return (
    <>
      <PageHeader title="Our services" text="Sales, installation, repair and support for computers, security and networks." crumbs={[[null, 'Services']]} />
      <section className="section">
        <div className="container grid grid-3">
          {SERVICES.map((s) => <ServiceCard key={s.title} {...s} />)}
        </div>
      </section>
      <ContactCta />
    </>
  );
}
