package com.minierp.service;

import com.minierp.dto.request.CompanyRequest;
import com.minierp.dto.response.CompanyResponse;
import com.minierp.entity.Company;
import com.minierp.repository.CompanyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CompanyService {
    private final CompanyRepository companyRepo;

    public CompanyResponse getCompany() {
        Company c = companyRepo.findById(1L).orElseThrow(() -> new RuntimeException("Company not configured"));
        return CompanyResponse.builder().id(c.getId()).name(c.getName()).address(c.getAddress()).phone(c.getPhone()).build();
    }

    @Transactional
    public CompanyResponse updateCompany(CompanyRequest req) {
        Company c = companyRepo.findById(1L).orElseGet(() -> Company.builder().id(1L).build());
        c.setName(req.getName());
        c.setAddress(req.getAddress());
        c.setPhone(req.getPhone());
        return getCompany();
    }
}
