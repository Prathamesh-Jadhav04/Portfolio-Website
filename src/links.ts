export const github='https://github.com/Prathamesh-Jadhav04'
export function repositoryName(url?:string){
 return url?.match(/^https:\/\/github\.com\/[^/]+\/([^/?#]+)/)?.[1]
}
export const resume='/Prathamesh-Jadhav-Resume.pdf'
export const external={target:'_blank',rel:'noopener noreferrer'}
export const email='Prathamesh.jadhav.office@gmail.com'
export const linkedin='https://www.linkedin.com/in/prathamesh-jadhav04'
