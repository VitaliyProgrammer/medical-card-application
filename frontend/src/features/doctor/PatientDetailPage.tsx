import { Link, useParams } from 'react-router';
import { formatAge, formatDate } from '../../shared/lib/format';
import { Avatar } from '../../shared/ui/Avatar';
import { Badge } from '../../shared/ui/Badge';
import { Card } from '../../shared/ui/Card';
import { ErrorState, Loader } from '../../shared/ui/States';
import { AllergyList, ConditionList } from '../medical-record/ClinicalLists';
import { DocumentGrid } from '../medical-record/DocumentGrid';
import { ExportPdfButton } from '../medical-record/ExportPdfButton';
import { useAllergies, useConditions, useDocuments, useProfile, useVisits } from '../medical-record/api';
import { VisitTimeline } from '../medical-record/VisitTimeline';
import { NewVisitForm } from './NewVisitForm';
import { ShareLinkPanel } from './ShareLinkPanel';
import styles from './PatientDetailPage.module.css';

export function PatientDetailPage() {
  const patientId = Number(useParams().patientId);
  const profile = useProfile(patientId);
  const allergies = useAllergies(patientId);
  const conditions = useConditions(patientId);
  const visits = useVisits(patientId);
  const documents = useDocuments(patientId);

  if (profile.isPending) return <Loader />;
  if (profile.isError) {
    return (
      <div className={styles.page}>
        <ErrorState error={profile.error} onRetry={() => profile.refetch()} />
        <Link to="/doctor" className={styles.back}>
          ← До списку пацієнтів
        </Link>
      </div>
    );
  }

  const patient = profile.data;
  const severe = allergies.data?.filter((allergy) => allergy.severity === 'SEVERE') ?? [];
  const facts = [formatAge(patient.age), patient.bloodGroup, patient.dateOfBirth && `нар. ${formatDate(patient.dateOfBirth)}`]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumbs} aria-label="Навігація">
        <Link to="/doctor">Мої пацієнти</Link> <span>/</span> <b>{patient.fullName}</b>
      </nav>

      <header className={styles.header}>
        <Avatar name={patient.fullName} size={46} />
        <div className={styles.headerText}>
          <h1 className={styles.name}>{patient.fullName}</h1>
          <div className={styles.facts}>{facts || 'дані профілю не заповнені'}</div>
        </div>
        <div className={styles.headerBadges}>
          {severe.map((allergy) => (
            <Badge key={allergy.id} tone="warning">
              ⚠ алергія: {allergy.name}
            </Badge>
          ))}
        </div>
        <ExportPdfButton patient={patientId} patientName={patient.fullName} />
      </header>

      <div className={styles.grid}>
        <div className={styles.column}>
          <Card title="Алергії">
            {allergies.isPending ? <Loader /> : allergies.isError ? <ErrorState error={allergies.error} /> : <AllergyList items={allergies.data} />}
          </Card>
          <Card title="Хронічні стани">
            {conditions.isPending ? <Loader /> : conditions.isError ? <ErrorState error={conditions.error} /> : <ConditionList items={conditions.data} />}
          </Card>
          <Card title="Історія візитів">
            {visits.isPending ? <Loader /> : visits.isError ? <ErrorState error={visits.error} /> : <VisitTimeline visits={visits.data} detailed />}
          </Card>
        </div>

        <div className={styles.column}>
          <Card>
            <NewVisitForm patientId={patientId} />
          </Card>
          <Card>
            <ShareLinkPanel patientId={patientId} />
          </Card>
          <Card title="Екстрений контакт">
            <p className={styles.contact}>
              {patient.emergencyContactName || '—'}
              {patient.emergencyContactPhone && <span> · {patient.emergencyContactPhone}</span>}
            </p>
          </Card>
        </div>
      </div>

      <Card title="Документи пацієнта">
        {documents.isPending ? (
          <Loader />
        ) : documents.isError ? (
          <ErrorState error={documents.error} />
        ) : (
          <DocumentGrid patient={patientId} documents={documents.data} />
        )}
      </Card>
    </div>
  );
}
