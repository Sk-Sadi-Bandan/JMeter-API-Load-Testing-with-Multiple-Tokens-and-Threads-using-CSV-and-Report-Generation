/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9222222222222223, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.829, 500, 1500, "HTTP Request - Retailer Details"], "isController": false}, {"data": [0.7066666666666667, 500, 1500, "HTTP Request - CMN ifarmer"], "isController": false}, {"data": [0.7066666666666667, 500, 1500, "HTTP Request - CMN all"], "isController": false}, {"data": [1.0, 500, 1500, "HTTP Request - CMN self"], "isController": false}, {"data": [0.87, 500, 1500, "HTTP Request - CMN question"], "isController": false}, {"data": [0.974, 500, 1500, "HTTP Request - Homepage-1"], "isController": false}, {"data": [0.999, 500, 1500, "HTTP Request - Homepage-0"], "isController": false}, {"data": [0.95, 500, 1500, "HTTP Request - Homepage"], "isController": false}, {"data": [0.903, 500, 1500, "HTTP Request - Retailer Details-1"], "isController": false}, {"data": [1.0, 500, 1500, "HTTP Request - Retailer Details-0"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 3600, 0, 0.0, 290.2997222222224, 49, 9069, 163.0, 592.9000000000001, 792.8999999999996, 1524.8299999999963, 58.10856617112973, 193.890681242232, 13.24561310590286], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["HTTP Request - Retailer Details", 500, 0, 0.0, 516.086, 321, 9069, 405.0, 781.6000000000005, 918.0, 1422.3500000000006, 8.29476268683953, 29.03976975812472, 3.0133317573284226], "isController": false}, {"data": ["HTTP Request - CMN ifarmer", 150, 0, 0.0, 804.7533333333337, 170, 8941, 507.5, 1431.9000000000003, 2055.499999999997, 8463.130000000008, 2.473737157181259, 51.49673337854775, 0.5362984852482807], "isController": false}, {"data": ["HTTP Request - CMN all", 150, 0, 0.0, 742.7866666666667, 260, 4760, 497.0, 1521.8000000000002, 1974.649999999994, 4590.170000000003, 2.451941938014908, 23.0228727871224, 0.521995451647705], "isController": false}, {"data": ["HTTP Request - CMN self", 150, 0, 0.0, 134.93999999999997, 106, 269, 126.0, 170.8, 188.0, 253.19000000000028, 2.4859543578779895, 3.563848630239149, 0.531664066772734], "isController": false}, {"data": ["HTTP Request - CMN question", 150, 0, 0.0, 376.4866666666666, 132, 2756, 221.0, 761.4000000000001, 1208.5999999999988, 2522.930000000004, 2.484142887898912, 19.640254707450772, 0.5409803359389231], "isController": false}, {"data": ["HTTP Request - Homepage-1", 500, 0, 0.0, 156.11200000000002, 83, 1065, 99.0, 424.4000000000002, 503.84999999999997, 761.910000000001, 8.32209850035785, 18.155828173632262, 1.3653442852149598], "isController": false}, {"data": ["HTTP Request - Homepage-0", 500, 0, 0.0, 64.26199999999996, 49, 576, 56.0, 73.0, 92.0, 328.98, 8.382089151900221, 3.331553012522841, 1.3751865014836298], "isController": false}, {"data": ["HTTP Request - Homepage", 500, 0, 0.0, 220.54799999999992, 135, 1508, 160.0, 496.10000000000065, 562.8499999999999, 1062.6200000000022, 8.312275568559649, 21.438202906802765, 2.7274654209336346], "isController": false}, {"data": ["HTTP Request - Retailer Details-1", 500, 0, 0.0, 388.172, 211, 8960, 288.0, 639.0, 758.8, 1313.0900000000008, 8.318913882603487, 25.671648309596698, 1.511052716957274], "isController": false}, {"data": ["HTTP Request - Retailer Details-0", 500, 0, 0.0, 127.28800000000003, 101, 489, 113.5, 159.0, 192.0, 384.97, 8.351846593281774, 3.4663425802194867, 1.5170346351078223], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 3600, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
