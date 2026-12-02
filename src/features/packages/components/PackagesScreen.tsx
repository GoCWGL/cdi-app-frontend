import Image from "next/image";
import Link from "next/link";
import championLogo from "@/assets/brand/champion-logo.webp";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { routes } from "@/config/routes";
import { getPackages } from "../api/get-packages";
import { CompareTable } from "./CompareTable";
import { PlanCard } from "./PlanCard";
import styles from "./PackagesScreen.module.scss";

/** Public Growth vs Premium sales page. Fully static Server Component. */
export async function PackagesScreen() {
  const { plans, comparison, contactEmail } = await getPackages();
  const mailto = `mailto:${contactEmail}`;

  return (
    <div className={styles.page}>
      <div className={`${styles.content} l-content`}>
        <header className={styles.header}>
          <Link href={routes.home} className={styles.brand}>
            <Image
              src={championLogo}
              alt="Champion Dentists & Doctors"
              className={styles.logo}
              sizes="140px"
              loading="eager"
            />
          </Link>
          <nav aria-label="Site" className={styles.nav}>
            <Link href={routes.admin.dashboard} className={styles.navLink}>
              Live demo
            </Link>
            <a href="#compare" className={styles.navLink}>
              Compare
            </a>
            <Button href={mailto} variant="primary">
              Book a discovery call
            </Button>
          </nav>
        </header>

        <section className={styles.hero}>
          <span className={styles.kicker}>For coaches &amp; consultants</span>
          <h1 className={styles.title}>One premium CRM. Two levels of capability.</h1>
          <p className={styles.lede}>
            Both packages share the same design, navigation and foundations. Premium unlocks deeper automation, learning
            management and custom modules — never a different interface.
          </p>
        </section>

        <section className={styles.plans}>
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} contactEmail={contactEmail} />
          ))}
        </section>

        <section id="compare" className={styles.compare}>
          <div className={styles.compareHead}>
            <h2 className={styles.sectionTitle}>Compare packages</h2>
            <p className={styles.sectionLede}>Same product, same quality. The difference is depth of functionality and customization.</p>
          </div>
          <CompareTable rows={comparison} />
          <p className={styles.footnote}>
            Premium is a starting point for advanced customization. Custom modules, integrations, automations, migrations
            and third-party service costs are scoped and documented per project.
          </p>
        </section>

        <Card as="section" padding="none" className={styles.cta}>
          <div className={styles.ctaText}>
            <h2 className={styles.ctaTitle}>Not sure which fits?</h2>
            <p className={styles.sectionLede}>
              Tell us how your coaching or consulting business runs today. We’ll map your workflow to the right package
              and show you the CRM configured with your terminology.
            </p>
          </div>
          <div className={styles.ctaAction}>
            <Button href={mailto} variant="primary" size="xl">
              Book a discovery call
            </Button>
            <span className={styles.ctaEmail}>{contactEmail}</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
