export type Contact = {
  id: number;
  name: string;
  email: string;
  company: string;
  country: string;
  service_of_interest: string;
  budget: string | null;
  description: string;
  created_at: string;
};

export type CreateContactInput = {
  name: string;
  email: string;
  company: string;
  country: string;
  serviceOfInterest: string;
  budget?: string;
  description: string;
};
