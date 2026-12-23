package com.novacrm.backend.config;

import com.novacrm.backend.model.*;
import com.novacrm.backend.repository.*;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Component
@Profile("demo")
public class DemoDataInitializer implements ApplicationRunner {

    private final CompanyRepository companies;
    private final ContactRepository contacts;
    private final OpportunityRepository opportunities;
    private final TaskRepository tasks;

    public DemoDataInitializer(
        CompanyRepository companies,
        ContactRepository contacts,
        OpportunityRepository opportunities,
        TaskRepository tasks
    ) {
        this.companies = companies;
        this.contacts = contacts;
        this.opportunities = opportunities;
        this.tasks = tasks;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {

        if (companies.count() > 0 ||
            contacts.count() > 0 ||
            opportunities.count() > 0 ||
            tasks.count() > 0) {

            System.out.println("Demo data skipped: database is not empty");
            return;
        }

        LocalDate today = LocalDate.now();

        String[][] companyData = {
            {"Nordik Studio", "Design"},
            {"Atlas Digital", "Technology"},
            {"Bloom Wellness", "Health and Wellness"},
            {"Horizon Retail", "Retail"},
            {"Pixel Avenue", "Marketing"},
            {"Maple Finance", "Finance"},
            {"Urban Habitat", "Real Estate"},
            {"Cloudberry Labs", "Software"}
        };

        List<Company> companyList = new ArrayList<>();

        for (int i = 0; i < companyData.length; i++) {
            Company company = new Company();
            company.setName(companyData[i][0]);
            company.setIndustry(companyData[i][1]);
            company.setEmail("company" + (i + 1) + "@example.com");
            company.setWebsite("https://example.com");
            company.setAddress("Montreal, Quebec, Canada");

            companyList.add(companies.save(company));
        }

        String[] firstNames = {
            "Emma", "Liam", "Olivia", "Noah",
            "Charlotte", "Adam", "Sofia", "Lucas",
            "Amelia", "Ethan", "Maya", "Leo",
            "Chloe", "Nathan", "Sarah", "Alex",
            "Julia", "Thomas", "Nora", "Daniel"
        };

        String[] lastNames = {
            "Martin", "Wilson", "Roy", "Taylor",
            "Bernard", "Clark", "Moreau", "Scott",
            "Gagnon", "Young", "Laurent", "King",
            "Girard", "Green", "Robert", "Hill",
            "Fortin", "Baker", "Richard", "Lee"
        };

        String[] jobTitles = {
            "CEO", "Product Manager", "IT Director",
            "Marketing Manager", "Operations Manager"
        };

        ContactStatus[] contactStatuses = {
            ContactStatus.LEAD,
            ContactStatus.PROSPECT,
            ContactStatus.CUSTOMER
        };

        List<Contact> contactList = new ArrayList<>();

        for (int i = 0; i < 20; i++) {
            Company company = companyList.get(i % 8);

            Contact contact = new Contact();
            contact.setFirstName(firstNames[i]);
            contact.setLastName(lastNames[i]);
            contact.setEmail("contact" + (i + 1) + "@example.com");
            contact.setCompany(company.getName());
            contact.setCompanyEntity(company);
            contact.setJobTitle(jobTitles[i % jobTitles.length]);
            contact.setStatus(contactStatuses[i % 3]);

            contactList.add(contacts.save(contact));
        }

        String[] titles = {
            "Corporate website redesign",
            "Mobile wellness application",
            "Customer portal",
            "E-commerce platform",
            "CRM integration",
            "Business intelligence dashboard",
            "Android application",
            "iOS application",
            "Cloud migration",
            "Booking platform",
            "Internal management system",
            "API development",
            "Digital transformation",
            "Website maintenance",
            "Data analytics platform"
        };

        long[] amounts = {
            10000, 15000, 15000, 20000, 12000,
            18000, 12000, 16000, 12000, 15000,
            20000, 12500, 4000, 2500, 3500
        };

        OpportunityStage[] stages = {
            OpportunityStage.NEW,
            OpportunityStage.NEW,
            OpportunityStage.QUALIFIED,
            OpportunityStage.QUALIFIED,
            OpportunityStage.PROPOSAL,
            OpportunityStage.PROPOSAL,
            OpportunityStage.PROPOSAL,
            OpportunityStage.NEGOTIATION,
            OpportunityStage.NEGOTIATION,
            OpportunityStage.WON,
            OpportunityStage.WON,
            OpportunityStage.WON,
            OpportunityStage.LOST,
            OpportunityStage.LOST,
            OpportunityStage.LOST
        };

        List<Opportunity> opportunityList = new ArrayList<>();

        for (int i = 0; i < titles.length; i++) {
            Contact contact = contactList.get(i);

            Opportunity opportunity = new Opportunity();
            opportunity.setTitle(titles[i]);
            opportunity.setDescription("Fictional client project for NovaCRM demonstration.");
            opportunity.setAmount(BigDecimal.valueOf(amounts[i]));
            opportunity.setStage(stages[i]);
            opportunity.setContact(contact);
            opportunity.setCompany(contact.getCompanyEntity());

            boolean closed = stages[i] == OpportunityStage.WON ||
                             stages[i] == OpportunityStage.LOST;

            opportunity.setExpectedCloseDate(
                closed
                    ? today.minusDays(i + 1)
                    : today.plusDays(7L + i * 14L)
            );

            opportunityList.add(opportunities.save(opportunity));
        }

        String[] taskTitles = {
            "Schedule discovery meeting",
            "Prepare project proposal",
            "Follow up with client",
            "Review technical requirements",
            "Send project estimate",
            "Prepare product demonstration",
            "Review project milestones",
            "Confirm client feedback"
        };

        TaskPriority[] priorities = {
            TaskPriority.LOW,
            TaskPriority.MEDIUM,
            TaskPriority.HIGH,
            TaskPriority.URGENT
        };

        for (int i = 0; i < 25; i++) {
            Opportunity opportunity =
                opportunityList.get(i % opportunityList.size());

            Task task = new Task();
            task.setTitle(
                taskTitles[i % taskTitles.length]
                    + " - " + opportunity.getTitle()
            );

            task.setDescription("Demo project follow-up activity.");
            task.setCompany(opportunity.getCompany());
            task.setContact(opportunity.getContact());
            task.setOpportunity(opportunity);
            task.setPriority(priorities[i % 4]);

            boolean closed =
                opportunity.getStage() == OpportunityStage.WON ||
                opportunity.getStage() == OpportunityStage.LOST;

            if (closed || i % 5 == 0) {
                task.setStatus(TaskStatus.COMPLETED);
                task.setDueDate(today.minusDays(i + 1));
            } else {
                task.setStatus(
                    i % 3 == 0
                        ? TaskStatus.IN_PROGRESS
                        : TaskStatus.PENDING
                );
                task.setDueDate(today.plusDays(i + 1));
            }

            tasks.save(task);
        }

        System.out.println("NovaCRM demo data initialized: 68 records");
    }
}
