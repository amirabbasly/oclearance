import{Calculator,Container,FileCheck,Plane,Ship,Truck}from'lucide-react';
export const calculators=[
 {slug:'import-cost',title:'محاسبه هزینه واردات',icon:Calculator,rate:0.08,unit:'درصد ارزش کالا'},
 {slug:'international-shipping',title:'هزینه حمل‌ونقل بین‌المللی',icon:Ship,rate:0.04,unit:'درصد ارزش محموله'},
 {slug:'customs-duty',title:'حقوق و عوارض گمرکی',icon:FileCheck,rate:0.05,unit:'درصد ارزش گمرکی'},
 {slug:'sea-freight',title:'هزینه حمل دریایی',icon:Container,rate:0.035,unit:'درصد ارزش کالا'},
 {slug:'air-freight',title:'هزینه حمل هوایی',icon:Plane,rate:0.09,unit:'درصد ارزش کالا'},
 {slug:'land-freight',title:'هزینه حمل زمینی',icon:Truck,rate:0.025,unit:'درصد ارزش کالا'},
] as const;
