import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'multiFilter'
})
export class MultiFilterPipe implements PipeTransform {
  transform(items: any[], selectedValues: string[], field: any): any[] {
    console.log("--------------In transform", selectedValues);

    if (!items || !selectedValues || selectedValues.length === 0) {
      return items;
    }

    return items.filter(item => {
      return selectedValues.includes(item[field]);
    });
  }
}