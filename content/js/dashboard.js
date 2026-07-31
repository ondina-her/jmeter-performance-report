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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [1.0, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "Get Item [GET /items/8]"], "isController": false}, {"data": [1.0, 500, 1500, "Delete scan [DELETE/scans/15]"], "isController": false}, {"data": [1.0, 500, 1500, "Delete item [DELETE/items/8]"], "isController": false}, {"data": [1.0, 500, 1500, "Delete scan [DELETE/scans/999999]"], "isController": false}, {"data": [1.0, 500, 1500, "Create Scan [POST /scans/]"], "isController": false}, {"data": [1.0, 500, 1500, "Debug Sampler"], "isController": false}, {"data": [1.0, 500, 1500, "Get scan [GET /scans/15]"], "isController": false}, {"data": [1.0, 500, 1500, "Create Item [POST /items/]"], "isController": false}, {"data": [1.0, 500, 1500, "Put item [PUT /items/999999]"], "isController": false}, {"data": [1.0, 500, 1500, "Delete item [DELETE/items/999999]"], "isController": false}, {"data": [1.0, 500, 1500, "Put item [PUT /items/8]"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 220, 0, 0.0, 14.945454545454558, 0, 139, 11.0, 30.900000000000006, 38.0, 47.369999999999976, 11.665517789914631, 2.392653209343019, 2.0497507821199425], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Get Item [GET /items/8]", 20, 0, 0.0, 10.650000000000002, 8, 24, 9.5, 16.60000000000001, 23.649999999999995, 24.0, 1.0821925220496726, 0.2986069307667334, 0.16380843839619066], "isController": false}, {"data": ["Delete scan [DELETE/scans/15]", 20, 0, 0.0, 16.900000000000002, 12, 45, 15.0, 18.0, 43.64999999999998, 45.0, 1.0818998160770315, 0.11938933517256302, 0.1880646164665152], "isController": false}, {"data": ["Delete item [DELETE/items/8]", 20, 0, 0.0, 18.2, 14, 35, 16.5, 29.800000000000026, 34.8, 35.0, 1.0818998160770315, 0.11938933517256302, 0.18700807367737746], "isController": false}, {"data": ["Delete scan [DELETE/scans/999999]", 20, 0, 0.0, 8.450000000000001, 7, 15, 8.0, 10.800000000000004, 14.799999999999997, 15.0, 1.085835278788208, 0.17602407839730713, 0.19299025462837288], "isController": false}, {"data": ["Create Scan [POST /scans/]", 20, 0, 0.0, 22.150000000000002, 17, 48, 20.0, 31.300000000000015, 47.19999999999999, 48.0, 1.08038029386344, 0.3097125344371219, 0.2727854736117113], "isController": false}, {"data": ["Debug Sampler", 20, 0, 0.0, 0.6, 0, 5, 0.0, 1.0, 4.799999999999997, 5.0, 1.0859531954172776, 0.3229756305315741, 0.0], "isController": false}, {"data": ["Get scan [GET /scans/15]", 20, 0, 0.0, 10.1, 7, 20, 10.0, 13.700000000000006, 19.699999999999996, 20.0, 1.08242680088759, 0.308185091600368, 0.16490095794771878], "isController": false}, {"data": ["Create Item [POST /items/]", 20, 0, 0.0, 41.65, 20, 139, 38.0, 44.60000000000001, 134.29999999999993, 139.0, 1.0686615014694096, 0.2072097081218274, 0.2593904454982634], "isController": false}, {"data": ["Put item [PUT /items/999999]", 20, 0, 0.0, 8.1, 7, 11, 8.0, 10.900000000000002, 11.0, 11.0, 1.08559952233621, 0.1876475736850676, 0.2073134634695761], "isController": false}, {"data": ["Delete item [DELETE/items/999999]", 20, 0, 0.0, 7.55, 6, 12, 7.0, 10.0, 11.899999999999999, 12.0, 1.085835278788208, 0.18980909658504805, 0.19299025462837288], "isController": false}, {"data": ["Put item [PUT /items/8]", 20, 0, 0.0, 20.050000000000004, 17, 29, 19.5, 23.900000000000002, 28.749999999999996, 29.0, 1.0817242684839634, 0.20234793323056952, 0.2604483578073449], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 220, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
