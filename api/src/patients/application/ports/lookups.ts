/**
 * What patients need to know about clinics: that one exists. Defined here, so patients never
 * depends on the clinics layers; the composition root passes the clinics repository.
 */
export interface ClinicLookup {
  findById(id: string): Promise<{ id: string } | null>;
}
