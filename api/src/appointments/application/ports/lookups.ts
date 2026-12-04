/**
 * What appointments need to know about clinics and patients. Defined here, so appointments never
 * depends on the clinics or patients layers; the composition root passes their repositories.
 */
export interface ClinicLookup {
  findById(id: string): Promise<{ id: string; timezone: string } | null>;
}

export interface PatientLookup {
  findById(id: string): Promise<{ id: string; clinicId: string } | null>;
}
