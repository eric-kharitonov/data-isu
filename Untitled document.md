Raw Data Used: In this project I created one main google sheet tab called Raw\_Data containing data on 54 countries. There are 11 types of data:  
 

- Country  
- Code  
- AI\_Invest\_Cumul\_2013\_2024\_BnUSD: Cumulative private AI investment for that country from 2013 to 2024, measured in billions of US dollars.  
- AI\_Invest\_2024\_BnUSD: private AI investment in the year 2024\.  
- AI\_Invest\_2025)BnUSD: private AI investment in the year 2025\.  
- Avg\_GDP\_Growth\_2013-2024: The average annual GDP growth rate from 2013 to 2024, expressed as a percentage.  
- GDP\_PerCapita\_2013\_2024: GDP per person in 2013 in current US dollars.  
- GDP\_PerCapita\_2024\_USD: GDP per person in 2024, in current US dollars.  
- GDP\_PerCapita\_Change\_2013\_2024\_pct: The percentage change in GDP per person between 2013 and 2024\.  
- Total\_RD\_pct\_GDP\_latest: The most recent available value for total R\&D expenditures as a percentage of GDP.  
- Total\_RD\_pct\_GDP\_latest\_year: The year corresponding to that R\&D percentage.

Data Collection Procedure: First I went to the World Bank Open Data website at [https://data.worldbank.org](https://data.worldbank.org)  
For GDP per capita (current USD) I used the indicator page [NY.GDP.PCAP.CD](http://NY.GDP.PCAP.CD). I selected all countries, set the years to 2013 through 2024, and downloaded the data as a CSV file.  
For GDP growth (annual %) I used the indicator page NY.GDP.MKTP. [KD.ZG](http://KD.ZG) with the same settings and also downloaded the CSV.  
For R\&D expenditure (% of GDP) I used the indicator page [GB.XPD.RSDV.GD.ZS](http://GB.XPD.RSDV.GD.ZS) and downloaded the CSV with all available years.   
In a spreadsheet, I opened each CSV and removed any non-country rows. I kept the 54 countries used in my project.  
From these files I copied the 2013 and 2024 GDP per capita values, the 2013 to 2024 GDP growth data, and the latest available R\&D % of GDP into my google sheet.  
I used Economy chapters of the Standord AI Index 2025 and 2026 reports which list private AI investment by country (cumulative from 2013 to 2024 and single year values for 2024 and 2025).  
For each country listed in the Stanford tables and graphs, I recorded the cumulative private AI investment for 2013 to 2024 in billions of USD, and separate investment amounts for 2024 and 2025\.  
I entered these values into the AI\_Invest\_Cumul\_2013\_2024\_BnUSD, AI\_Invest\_2024\_BnUSD, and AI\_Invest\_2025\_BnUSD columns in my google sheet.  
For countries that did not appear individually in the AI index, I left the AI investment cells blank.  
The AI investment numbers are private sector investments only, from the Stanford AI index. Government AI budgets and public R\&D spending are not included, so total AI spending by country is underestimated.  
R\&D % of GDP data is not available for every year. I used the most recent year between 2020 and 2023 for each country which means R\&D year is not the same for all countries.  
Some countries have missing values for AI investment in 2024 or 2025\. I kept these cells blank.  
Because GDP per capita is measured in US dollars, changes to the exchange rate can make numbers go up or down even if real income has not changed.

