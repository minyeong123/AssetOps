package com.example.backend;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/stocks")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173") // 리액트(Vite) 개발 포트 접근 허용
public class StockController {

    private final StockService stockService;

    // GET http://localhost:8080/api/v1/stocks?ticker=NVDA
    @GetMapping
    public StockPriceDto getStock(@RequestParam String ticker) {
        return stockService.getStockInfo(ticker);
    }
}