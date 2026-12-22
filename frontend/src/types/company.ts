export interface Company {
    id: number;
    name: string;
    industry: string | null;
    website: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    createdAt: string;
}

export type CompanyRequest = Omit<
    Company,
    'id' | 'createdAt'
>;
