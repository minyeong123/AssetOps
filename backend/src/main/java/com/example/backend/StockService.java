package com.example.backend;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.math.BigDecimal;
import java.util.Map;

@Service
public class StockService {

    @Value("${finnhub.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    public StockPriceDto getStockInfo(String ticker) {
        String quoteUrl = "https://finnhub.io/api/v1/quote?symbol=" + ticker + "&token=" + apiKey;
        Map quoteData = restTemplate.getForObject(quoteUrl, Map.class);

        String profileUrl = "https://finnhub.io/api/v1/stock/profile2?symbol=" + ticker + "&token=" + apiKey;
        Map profileData = restTemplate.getForObject(profileUrl, Map.class);

        if (quoteData == null || quoteData.get("c") == null) {
            throw new IllegalArgumentException("유효하지 않은 티커: " + ticker);
        }

        double price = ((Number) quoteData.get("c")).doubleValue();
        double prevClose = ((Number) quoteData.get("pc")).doubleValue();
        double changePercent = prevClose != 0
                ? ((price - prevClose) / prevClose) * 100
                : 0;

        // ✅ 거래량 추가
        long volume = quoteData.get("v") != null
                ? ((Number) quoteData.get("v")).longValue()
                : 0L;

        String name = (profileData != null && profileData.get("name") != null)
                ? profileData.get("name").toString()
                : ticker;

        return new StockPriceDto(
                ticker,
                name,
                BigDecimal.valueOf(price),
                BigDecimal.valueOf(changePercent),
                volume  // ✅ 추가
        );
    }
}