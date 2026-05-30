package com.example.backend;

import lombok.AllArgsConstructor;
import lombok.Getter;
import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class StockPriceDto {
    private String ticker;
    private String companyName;
    private BigDecimal currentPrice;
    private BigDecimal changePercent;
    private Long volume;
}